import React ,{
    useState,
    useEffect,
    useRef,
    useReducer,
    useMemo,
    useCallback,
} from "react";
import { initialAttendances } from "./data";  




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


export default function ClassManagement(){
const [savedClasses, setSavedClasses] = useLocalStorage(  "classes_data",   initialAttendances  );

   const nameRef = useRef();
   const classRef = useRef();
   const dateRef = useRef;

  const [darkMode, setDarkMode] = useState(false);
  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const [editingId, setEditingId] = useState(null);

  const handleDelete = useCallback((id, name) => {
    const isConfirmed = window.confirm(
      `Bạn có chắc chắn muốn xóa  "${name}" không?`
    );
    if (isConfirmed) {
      dispatch({ type: "DELETE_CLASS", payload: id });
    }
  }, []);

  useEffect(() => {
    document.title = `Quản lý Lớp học (${classes.length})`;
  }, [classes.length]);


  return(
    <div className={`app-container ${darkMode ? "dark" : "light"}`}>
         <header className="header-bar">
        <h1 className="app-title">Quản lý Lớp học</h1>
        <button
          className="theme-toggle-btn"
          onClick={toggleDarkMode}
          title="Chuyển đổi Sáng / Tối"
        >
          {darkMode ? (
            <Sang color="#f39c12" />
          ) : (
            <Toi color="#2c3e50" />
          )}
        </button>
      </header>
      <div className="filter-reset">
        <form className="class-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            ref={nameRef}
            type="text"
            className="form-control"
            required
          />
        </div>
        </form>

      </div>

        <div className="summary-section">
        Tổng số bản ghi: <strong>{attendances.length}</strong>
        Có mặt:<strong>{}</strong>
        Vắng mặt:<strong>{}</strong>
        Tỷ lệ đi học:<strong>{}</strong>
      </div>

      <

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
          <tr></tr>
          <tr>{attendances.status}</tr>
          <tr><button
                     className="btn-action btn-delete"
                      onClick={() => handleDelete(attendances.id, attendances.name)}
                    >
                      Delete
                    </button></tr>
          </tbody>
          </table>
       </div>
    </div>
  )
}
