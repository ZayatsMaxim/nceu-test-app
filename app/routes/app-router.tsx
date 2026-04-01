"use client";

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import TaskPage from "@/app/pages/task-page";
import TasksPage from "@/app/pages/table-page";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TasksPage />} />
        <Route path="/task/:id" element={<TaskPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
