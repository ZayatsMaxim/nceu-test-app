"use client";

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import TasksPage from "@/app/pages/tasks-page";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TasksPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
