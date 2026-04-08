import Button from "@mui/material/Button";
import React, { useContext, useState } from "react";
import { Link } from "react-router-dom";
import LockIcon from '@mui/icons-material/Lock';
import { AuthContext } from "../contexts/AuthContext";
import Snackbar from "@mui/material/Snackbar";

export default function Authentication() {

  const [username, setUsername] = useState()
  const [password, setPassword] = useState()
  const [name, setName] = useState()
  const [error, setError] = useState()
  const [message, setMessage] = useState()


  const [formState, setFormState] = useState(0)

  const [open, setOpen] = useState(false)

  const { handleRegister, handleLogin } = useContext(AuthContext)

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      if (formState === 0) {
        let result = await handleLogin(username, password)
      }
      if (formState === 1) {
        let result = await handleRegister(username, name, password);
        console.log(result);
        setUsername('')
        setMessage(result);
        setOpen(true)
        setError('')
        setFormState(0)
        setPassword('')
      }
    } catch (err) {
      let message = (err.response.data.message)
      setError(message)
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#0a1828] text-white grid grid-cols-3">
      <div className="col-span-2 sm:block hidden">
        <img
          src="/AuthImage.png"
          className="h-full object-cover object-center"
        />
      </div>

      <div className="sm:col-span-1 col-span-3 flex flex-col items-center justify-center px-5 border-2 gap-5 border-gray-600 m-6 rounded-3xl bg-[#0e243c]">
        {/* <h2 className="text-5xl font-medium mb-10">Authentication</h2> */}
        <LockIcon style={{ width: '3rem', height: '3rem' }} className="mb-10" />

        <div>
          <Button variant={formState === 0 ? 'contained' : ''} onClick={() => setFormState(0)}>Login</Button>
          <Button variant={formState === 1 ? 'contained' : ''} onClick={() => setFormState(1)}>Signup</Button>
        </div>
        <form   
        onSubmit={handleAuth}
        className="w-full h-80 sm:p-5 p-0 flex flex-col gap-5"> 

          {formState === 1 ? <div>
            <p className="mb-2 text-zinc-400">Full name</p>
            <input
              type="text"
              placeholder="John doe"
              required
              name="name"
              value={name || ''}
              onChange={(e) => setName(e.target.value)}
              className="px-4 py-2 w-full rounded-lg text-white bg-zinc-500 border-none outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div> : ''}

          <div>
            <p className="mb-2 text-zinc-400">Username</p>
            <input
              type="text"
              placeholder="john"
              required
              name="username"
              value={username || ''}
              onChange={(e) => setUsername(e.target.value)}
              className="px-4 py-2 w-full rounded-lg text-white bg-zinc-500 border-none outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <p className="mb-2 text-zinc-400">Password</p>
            <input
              type="password"
              placeholder="Od3#&@DNJ"
              required
              name="password"
              value={password || ''}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-2 w-full rounded-lg text-white bg-zinc-500 border-none outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <p style={{ color: 'red' }}>{error}</p>

          <button 
            type="submit"
            className="w-full bg-white text-black font-medium py-2 rounded-lg mt-3 active:scale-95">
            {formState === 0 ? 'Log in' : 'Register'}
          </button>
        </form>
      </div>

      <Snackbar
        open={open}
        autoHideDuration={4000}
        message={message}
      />
    </div>
  );
}
