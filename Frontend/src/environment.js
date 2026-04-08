let IS_PROD = true;

const server = IS_PROD ?
    "https ://connect-2kef.onrender.com":
    "http://localhost:8000"

export default server