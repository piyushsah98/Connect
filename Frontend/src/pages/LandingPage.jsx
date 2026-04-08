import "../App.css"
import { Link, useNavigate } from 'react-router-dom'

const LandingPage = () => {

  const navigate = useNavigate();

  let token = localStorage.getItem('token');

  return (
    <div className='LandingPageContainer'>
      <nav>
        <div className='navHeader'>
          <h2>Connect</h2>
        </div>

        {!token ? <div className='navlist'>
          <p onClick={() => {
            navigate('/fhdfep')
          }}>Join as Guest</p>

          <p onClick={() => {
            navigate('/auth')
          }}>Register</p>

          <div onClick={() => {
            navigate('/auth')
          }}
            role='button'>
            <p>Login</p>
          </div>
        </div> :
          <div>
            <p className="bg-white text-black px-3 py-2 rounded font-medium cursor-pointer active:scale-95"
            onClick={() => {
              localStorage.removeItem('token');
              navigate('/')
            }}>Logout</p>
          </div>
        }
      </nav>

      <div className="landingMainContainer">
        <div>
          <h1><span style={{ color: '#FF9839' }}>Connect</span> with your <br /> Loved Ones</h1>

          <p>Cover a distance by Connect</p>

          <div role='button' className="active:scale-95">
            {token ? <Link to={'/home'}>Get Started</Link> : <Link to={'/auth'}>Get Started</Link>}
          </div>
        </div>
        <div>

          <img src="/mobile.png" alt="" />

        </div>
      </div>



    </div>
  )
}

export default LandingPage
