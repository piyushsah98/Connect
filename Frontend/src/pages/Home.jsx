import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom"
import withAuth from "../utils/withAuth";
import { AuthContext } from "../contexts/AuthContext";
import { Button, IconButton, TextField } from "@mui/material";
import HistoryIcon from '@mui/icons-material/History';

const Home = () => {
  let navigate = useNavigate();
  const [meetingCode, setMeetingCode] = useState('');

  const { addToUserHistory } = useContext(AuthContext)
  let handleVideoCall = async () => {
    if (meetingCode.trim().length > 0) {
      try {
        await addToUserHistory(meetingCode)
      } catch (e) {
        console.error("Failed to add to history:", e)
      }
      navigate(`/${meetingCode}`)
    }
  }

  return (
    <div className="min-h-screen w-full">

      <div className="flex items-center justify-between px-7 py-3 h-[10vh]">
        <h1 className="sm:text-2xl text-xl font-bold cursor-pointer" onClick={() => navigate('/')}>Connect</h1>
        <div className="flex items-center gap-5">
          <div className="flex items-center">
            <IconButton onClick={() => {
              navigate('/history')
            }}>
              <HistoryIcon></HistoryIcon>
            </IconButton>
            <p className="sm:text-xl text-lg text-zinc-600 mb-1 cursor-pointer">history</p>
          </div>
          <Button
            onClick={() => {
              localStorage.removeItem('token');
              navigate('/auth');
            }}
            variant="contained">
            Logout
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:gap-10 gap-5 sm:px-20 px-5 h-[90vh]">
        <div className="sm:col-span-1 col-span-2 flex flex-col gap-7 justify-center">
          <div className="sm:mt-10 mt-0">
            <h1 className="sm:text-6xl text-4xl font-bold tracking-wide">Providing Quality <br /> VideoCalls for <br /> <span className="text-blue-500">Seamless</span> <br /> <span className="text-blue-500">Communication</span></h1>
          </div>

          <div className="flex flex-col gap-5 justify-center">
            <p className="sm:pr-30">Experience the ethereal studio feel. Designed for professionals who value clarity, privacy, and seamless collaboration in every pixel.</p>
            <div className="flex items-center gap-5">
              <div className="border-2 border-zinc-400 px-4 py-2 mt-5 rounded-2xl w-[60%] sm:flex justify-between sm:visible hidden">
                <input type="text"
                  onChange={e => setMeetingCode(e.target.value)}
                  placeholder="Enter Meeting code"
                  className="outline-none"
                  required
                />
                <button
                  onClick={handleVideoCall}
                  className="bg-blue-700 px-5 py-2 text-white rounded-xl font-medium">JOIN</button>
              </div>
            </div>
          </div>
        </div>

        <div className="sm:col-span-1 col-span-2 flex items-center justify-center">
          <img src="../videoCall.svg"/>
        </div>

        <div className="col-span-2 flex items-center gap-5 sm:hidden visible">
          <div className="border-2 border-zinc-400 px-4 py-2 rounded-2xl w-full flex justify-between">
            <input type="text"
              onChange={e => setMeetingCode(e.target.value)}
              placeholder="Enter Meeting code"
              className="outline-none"
              required
            />
            <button
              onClick={handleVideoCall}
              className="bg-blue-700 px-5 py-2 text-white rounded-xl font-medium">JOIN</button>
          </div>
        </div>
      </div>

    </div>
  )
}

export default withAuth(Home)