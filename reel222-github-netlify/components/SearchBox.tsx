"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export default function SearchBox() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function searchHref(v: string) {
    const region = new URLSearchParams(window.location.search).get("region");
    return `/search?${new URLSearchParams({ q: v.trim(), ...(region ? { region } : {}) })}`;
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setValue(v);
    if (timer.current) clearTimeout(timer.current);
    if (v.trim().length < 2) return;
    timer.current = setTimeout(
      () => router.push(searchHref(v)),
      400
    );
  }

  return (
    <form
      className="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (timer.current) clearTimeout(timer.current);
        if (value.trim()) router.push(searchHref(value));
      }}
    >
      <input
        type="search"
        placeholder="Type anything to search …"
        aria-label="Search"
        value={value}
        onChange={onChange}
      />
      <button type="submit" aria-label="Submit search">Search</button>
    </form>
  );
}
