import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Task from './userPages/Task';
import Login from './userPages/Login';
import Register from './userPages/Register';
import AddTask from './userPages/AddTask';
const queryClient = new QueryClient();

createRoot(document.getElementById('root')).render(
  
    <BrowserRouter>
    <QueryClientProvider client={queryClient}>
       <Routes>
        <Route path='register' element={<Register/>}/>
        <Route path='login' element={<Login/>}/>
        <Route path='/' element={<AddTask/>}/>
        <Route path='/taskList' element={<Task/>}/>
       </Routes>
    </QueryClientProvider>
    </BrowserRouter>
  
)
