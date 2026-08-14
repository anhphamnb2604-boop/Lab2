import React, {
  useState,
  useEffect,
  useRef,
  useReducer,
  useMemo,
  useCallback,
} from "react";
import { initialAttendances } from "./data";

// Sun and Moon SVG Icon components
const Sang = ({ color = "#f39c12", size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="5" fill={color} />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const Toi = ({ color = "#ffffff", size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={color}
    stroke={color}
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

// Custom hook for localStorage persistence
function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Lỗi đọc localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`Lỗi ghi localStorage key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

// Reducer function for attendance state management
function attendanceReducer(state, action) {
  switch (action.type) {
    case "SET_ATTENDANCES":
      return action.payload;
    case "ADD_ATTENDANCE":
      return [action.payload, ...state];
    case "UPDATE_ATTENDANCE":
      return state.map((item) =>
        item.id === action.payload.id ? { ...item, ...action.payload } : item
      );
    case "DELETE_CLASS":
    case "DELETE_ATTENDANCE":
      return state.filter((item) => item.id !== action.payload);
    case "TOGGLE_STATUS":
      return state.map((item) =>
        item.id === action.payload
          ? {
              ...item,
              status: item.status === "PRESENT" ? "ABSENT" : "PRESENT",
            }
          : item
      );
    default:
      return state;
  }
}

export default function ClassManagement() {
  const [savedClasses, setSavedClasses] = useLocalStorage(
    "classes_data",
    initialAttendances
  );

  const [attendances, dispatch] = useReducer(
    attendanceReducer,
    savedClasses
  );

  // Sync state to local storage when attendances change
  useEffect(() => {
    setSavedClasses(attendances);
  }, [attendances, setSavedClasses]);

  // Refs for form inputs
  const nameRef = useRef();
  const classRef = useRef();
  const dateRef = useRef();
  const statusRef = useRef();

  // Dark mode state
  const [darkMode, setDarkMode] = useState(false);
  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Editing state
  const [editingId, setEditingId] = useState(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [filterClass, setFilterClass] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  // Document title update effect
  useEffect(() => {
    document.title = `Quản lý Lớp học (${attendances.length})`;
  }, [attendances.length]);

  // Handle Delete with useCallback
  const handleDelete = useCallback((id, name) => {
    const isConfirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa "${name}" không?`
    );
    if (isConfirmed) {
      dispatch({ type: "DELETE_CLASS", payload: id });
    }
  }, []);

  // Handle Toggle Status with useCallback
  const handleToggleStatus = useCallback((id) => {
    dispatch({ type: "TOGGLE_STATUS", payload: id });
  }, []);

  // Reset form inputs
  const resetForm = () => {
    if (nameRef.current) nameRef.current.value = "";
    if (classRef.current) classRef.current.value = "";
    if (dateRef.current)
      dateRef.current.value = new Date().toISOString().substring(0, 10);
    if (statusRef.current) statusRef.current.value = "PRESENT";
  };

  // Handle Edit initiation
  const handleEdit = (item) => {
    setEditingId(item.id);
    if (nameRef.current) nameRef.current.value = item.name;
    if (classRef.current) classRef.current.value = item.classId;
    if (dateRef.current) {
      const formattedDate = item.date
        ? item.date.substring(0, 10)
        : new Date().toISOString().substring(0, 10);
      dateRef.current.value = formattedDate;
    }
    if (statusRef.current) statusRef.current.value = item.status;
  };

  // Cancel edit
  const handleCancelEdit = () => {
    setEditingId(null);
    resetForm();
  };

  // Form Submit Handler
  const handleSubmit = (e) => {
    e.preventDefault();
    const name = nameRef.current?.value.trim();
    const classId = classRef.current?.value.trim();
    const date = dateRef.current?.value;
    const status = statusRef.current?.value || "PRESENT";

    if (!name || !classId || !date) return;

    if (editingId !== null) {
      dispatch({
        type: "UPDATE_ATTENDANCE",
        payload: {
          id: editingId,
          name,
          classId,
          date: new Date(date).toISOString(),
          status,
        },
      });
      setEditingId(null);
    } else {
      dispatch({
        type: "ADD_ATTENDANCE",
        payload: {
          id: Date.now(),
          name,
          classId,
          date: new Date(date).toISOString(),
          status,
        },
      });
    }
    resetForm();
  };

  // Get unique class list for filtering
  const uniqueClasses = useMemo(() => {
    const classesSet = new Set(attendances.map((item) => item.classId));
    return Array.from(classesSet);
  }, [attendances]);

  // Filtered attendances memo
  const filteredAttendances = useMemo(() => {
    return attendances.filter((item) => {
      const matchesName = item.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesClass =
        filterClass === "ALL" || item.classId === filterClass;
      const matchesStatus =
        filterStatus === "ALL" || item.status === filterStatus;
      return matchesName && matchesClass && matchesStatus;
    });
  }, [attendances, searchTerm, filterClass, filterStatus]);

  // Summary statistics using useMemo
  const summary = useMemo(() => {
    const total = attendances.length;
    const present = attendances.filter((a) => a.status === "PRESENT").length;
    const absent = attendances.filter((a) => a.status === "ABSENT").length;
    const rate = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
    return { total, present, absent, rate };
  }, [attendances]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setFilterClass("ALL");
    setFilterStatus("ALL");
  };

  return (
    <div className={`app-container ${darkMode ? "dark" : "light"}`}>
      <header className="header-bar">
        <h1 className="app-title">📋 Quản lý Lớp học & Điểm danh</h1>
        <button
          className="theme-toggle-btn"
          onClick={toggleDarkMode}
          title="Chuyển đổi Sáng / Tối"
        >
          {darkMode ? <Sang color="#f39c12" /> : <Toi color="#ffffff" />}
          <span>{darkMode ? "Chế độ Sáng" : "Chế độ Tối"}</span>
        </button>
      </header>

      {/* Main Content Layout */}
      <div className="main-content">
        {/* Form Add / Edit */}
        <div className="card-panel form-card">
          <h2>
            {editingId !== null
              ? "✏️ Chỉnh sửa Sinh viên"
              : "➕ Thêm Điểm danh mới"}
          </h2>
          <form className="class-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Tên Sinh viên:</label>
              <input
                ref={nameRef}
                type="text"
                className="form-control"
                placeholder="Nhập tên sinh viên..."
                required
              />
            </div>

            <div className="form-group">
              <label>Mã Lớp:</label>
              <input
                ref={classRef}
                type="text"
                className="form-control"
                placeholder="VD: SE2601..."
                required
              />
            </div>

            <div className="form-group">
              <label>Ngày:</label>
              <input
                ref={dateRef}
                type="date"
                className="form-control"
                defaultValue={new Date().toISOString().substring(0, 10)}
                required
              />
            </div>

            <div className="form-group">
              <label>Trạng thái:</label>
              <select ref={statusRef} className="form-select">
                <option value="PRESENT">Có mặt (PRESENT)</option>
                <option value="ABSENT">Vắng mặt (ABSENT)</option>
              </select>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId !== null ? "Lưu cập nhật" : "Thêm mới"}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                >
                  Hủy
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Filter and Summary Panel */}
        <div className="card-panel filter-summary-panel">
          {/* Summary Section */}
          <div className="summary-section">
            <div className="summary-card total">
              <div className="label">Tổng số bản ghi</div>
              <div className="value">{summary.total}</div>
            </div>
            <div className="summary-card present">
              <div className="label">Có mặt</div>
              <div className="value">{summary.present}</div>
            </div>
            <div className="summary-card absent">
              <div className="label">Vắng mặt</div>
              <div className="value">{summary.absent}</div>
            </div>
            <div className="summary-card rate">
              <div className="label">Tỷ lệ đi học</div>
              <div className="value">{summary.rate}%</div>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-group">
              <input
                type="text"
                className="form-control"
                placeholder="🔍 Tìm kiếm theo tên..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <select
                className="form-select"
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
              >
                <option value="ALL">Tất cả Mã Lớp</option>
                {uniqueClasses.map((cls) => (
                  <option key={cls} value={cls}>
                    Lớp: {cls}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="ALL">Tất cả Trạng thái</option>
                <option value="PRESENT">Có mặt</option>
                <option value="ABSENT">Vắng mặt</option>
              </select>
            </div>
            <button
              className="btn btn-outline"
              onClick={handleResetFilters}
              type="button"
            >
              🔄 Đặt lại
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="card-panel table-card">
        <div className="table-wrapper">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã Lớp</th>
                <th>Tên Sinh viên</th>
                <th>Ngày</th>
                <th>Trạng Thái</th>
                <th>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredAttendances.length === 0 ? (
                <tr>
                  <td colSpan="6" className="no-data">
                    Không tìm thấy bản ghi nào.
                  </td>
                </tr>
              ) : (
                filteredAttendances.map((item, index) => (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>
                      <span className="class-badge">{item.classId}</span>
                    </td>
                    <td className="student-name">{item.name}</td>
                    <td>
                      {item.date
                        ? new Date(item.date).toLocaleDateString("vi-VN")
                        : "N/A"}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          item.status === "PRESENT" ? "present" : "absent"
                        }`}
                        onClick={() => handleToggleStatus(item.id)}
                        title="Click để đổi trạng thái"
                      >
                        {item.status === "PRESENT" ? "✓ Có mặt" : "✗ Vắng mặt"}
                      </span>
                    </td>
                    <td>
                      <div className="btn-group">
                        <button
                          className="btn-action btn-edit"
                          onClick={() => handleEdit(item)}
                        >
                          Sửa
                        </button>
                        <button
                          className="btn-action btn-delete"
                          onClick={() => handleDelete(item.id, item.name)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
