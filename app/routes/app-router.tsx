"use client";

import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import TaskFormPage from "@/app/pages/task-form-page";
import TaskPage from "@/app/pages/task-page";
import TasksPage from "@/app/pages/table-page";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TasksPage />} />
        <Route path="/task/new" element={<TaskFormPage mode="create" />} />
        <Route path="/task/:id" element={<TaskPage />} />
        <Route path="/task/:id/edit" element={<TaskFormPage mode="edit" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
