import { useEffect, useState } from "react";

/** Giá trị trễ `delay` ms sau lần thay đổi cuối (P5-A6): ô tìm kiếm không gọi API mỗi lần gõ phím. */
export default function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
