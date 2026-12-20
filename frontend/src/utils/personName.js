/** Tên không phải tên người (tên mặc định của tài khoản quản trị, tên chức danh, tên đơn vị). */
const NOT_A_PERSON = /(quản trị|admin|giảng viên|sinh viên|cán bộ|người dùng|tài khoản|\bkhoa\b|\bphòng\b)/i;

/**
 * Tên gọi: chữ cuối của họ tên tiếng Việt ("Trần Minh Khang" → "Khang"). Tên là chức danh hay đơn vị
 * ("Quản trị viên") thì không gọi tên, tránh câu chào kiểu "Chào buổi chiều, viên".
 */
export const givenName = (fullName) => {
  const name = (fullName || "").trim();
  if (!name || NOT_A_PERSON.test(name)) return null;
  return name.split(/\s+/).pop();
};
