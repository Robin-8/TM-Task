import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../api/axiosInstance";
import {
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaRegCircle,
  FaPlus,
} from "react-icons/fa";

const Task = () => {
  const token = localStorage.getItem("token");
  const queryClient = useQueryClient();

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");

  // Fetch tasks
  const {
    data: tasks = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["task"],
    queryFn: async () => {
      const res = await axiosInstance.get("/user/getAllTasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data.tasks;
    },
  });

  // Add task
  const addTaskMutation = useMutation({
    mutationFn: async () => {
      return axiosInstance.post(
        "/user/addTask",
        { title: newTitle, description: newDescription },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["task"] });
      setNewTitle("");
      setNewDescription("");
    },
  });

  // Delete task
  const deleteTaskMutation = useMutation({
    mutationFn: (taskId) => {
      return axiosInstance.delete(`/user/deleteTask/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["task"] }),
  });

  // Toggle complete
  // Toggle task completion
  const toggleTaskMutation = useMutation({
    mutationFn: (task) => {
      // This is where your axiosInstance.put goes
      return axiosInstance.put(
        `/user/updateTask/${task._id}`,
        { isCompleted: !task.isCompleted }, // toggle the status
        { headers: { Authorization: `Bearer ${token}` } }
      );
    },
    onSuccess: () => {
      // Refresh the task list after success
      queryClient.invalidateQueries({ queryKey: ["task"] });
    },
  });

  // Edit task
  const handleEdit = (task) => {
    const updatedTitle = prompt("Edit title:", task.title);
    const updatedDescription = prompt("Edit description:", task.description);

    if (!updatedTitle || !updatedDescription) return;

    axiosInstance
      .put(
        `/user/updateTask/${task._id}`,
        { title: updatedTitle, description: updatedDescription },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .then(() => queryClient.invalidateQueries({ queryKey: ["task"] }))
      .catch((err) => alert("Error updating task: " + err.message));
  };

  if (isLoading) return <p className="text-blue-600 p-4">Loading tasks...</p>;
  if (isError)
    return <p className="text-red-600 p-4">Error: {error.message}</p>;

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white shadow-xl rounded-lg">
      <h2 className="text-3xl font-bold mb-6 text-gray-800 border-b pb-2">
        My Tasks
      </h2>

      {/* Add Task Form */}
      <div className="flex flex-col space-y-2 mb-6">
        <input
          type="text"
          placeholder="Task title"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="border p-2 rounded"
        />
        <input
          type="text"
          placeholder="Task description"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          className="border p-2 rounded"
        />
        <button
          onClick={() => addTaskMutation.mutate()}
          className="bg-blue-500 text-white p-2 rounded flex items-center justify-center hover:bg-blue-600"
        >
          <FaPlus className="mr-2" /> Add Task
        </button>
      </div>

      {(deleteTaskMutation.isLoading ||
        toggleTaskMutation.isLoading ||
        addTaskMutation.isLoading) && (
        <p className="text-yellow-600 mb-4">Processing...</p>
      )}

      {tasks.length > 0 ? (
        <ul className="space-y-4">
          {tasks.map((task) => (
            <li
              key={task._id}
              className={`p-4 border rounded flex justify-between items-center transition ${
                task.isCompleted
                  ? "bg-green-100/50 line-through text-gray-500"
                  : "bg-gray-50 hover:bg-gray-100"
              }`}
            >
              <div className="flex-1 min-w-0 pr-4">
                <h3 className="text-lg font-semibold truncate">{task.title}</h3>
                <p className="text-sm truncate">{task.description}</p>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => toggleTaskMutation.mutate(task)}
                  className={`p-2 rounded-full transition-colors ${
                    task.isCompleted
                      ? "text-green-600 hover:text-green-700 bg-white shadow"
                      : "text-gray-400 hover:text-green-500"
                  }`}
                  aria-label={
                    task.isCompleted ? "Mark as Incomplete" : "Mark as Complete"
                  }
                >
                  {task.isCompleted ? (
                    <FaCheckCircle size={20} />
                  ) : (
                    <FaRegCircle size={20} />
                  )}
                </button>

                <button
                  onClick={() => handleEdit(task)}
                  className="text-blue-500 hover:text-blue-700 p-2 rounded-full hover:bg-blue-100"
                  aria-label="Edit Task"
                >
                  <FaEdit size={20} />
                </button>

                <button
                  onClick={() => {
                    if (
                      window.confirm(
                        "Are you sure you want to delete this task?"
                      )
                    )
                      deleteTaskMutation.mutate(task._id);
                  }}
                  className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100"
                  aria-label="Delete Task"
                >
                  <FaTrash size={20} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-center p-8 bg-indigo-50 rounded-lg">
          <p className="text-lg text-indigo-700 font-medium">
            You currently have no tasks. Start by adding one! 📝
          </p>
        </div>
      )}
    </div>
  );
};

export default Task;
