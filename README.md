# Connect

Connect is a high-performance, full-stack real-time communication platform. It is designed with a modular architecture to provide a clean separation between frontend user experience and backend orchestration, enabling features like instant messaging and live peer-to-peer interactions.

## Project Overview

The primary goal of Connect is to bridge the gap between users through reliable, real-time data exchange. Whether it's text-based chat or high-fidelity media streaming, the application ensures low latency and high availability by utilizing modern web protocols.

### Key Features

- **Instant Messaging**: Real-time text communication with delivery status and room-based multiplexing.
- **Peer-to-Peer Media**: Secure, direct video and audio streaming between clients.
- **Secure Authentication**: Robust user credential handling using industry-standard hashing.
- **Modular Frontend**: An extensible client-side architecture leveraging advanced filesystem abstractions for state and configuration management.

## Project Structure

The repository is organized into two main directories:

- **Backend**: A Node.js server-side application. It utilizes modern utility libraries for robust error handling and prototyping.
- **Frontend**: The client-side application, built using modern JavaScript practices and advanced filesystem abstractions.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16.x or later recommended)
- npm or yarn

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd Connect
   ```

2. **Setup the Backend**:
   Navigate to the `Backend` directory and install the necessary dependencies:
   ```bash
   cd Backend
   npm install
   ```
   *Note: Ensure you configure your environment variables in a `.env` file.*

3. **Setup the Frontend**:
   Navigate to the `Frontend` directory and install the necessary dependencies:
   ```bash
   cd ../Frontend
   npm install
   ```

### Running the Application

- **Backend**: Run `npm start` (or your defined start script) within the `Backend` folder.
- **Frontend**: Run `npm start` (or your defined dev script) within the `Frontend` folder.

## Technologies Used

- **Socket.io**: Acts as the signaling layer, managing real-time bidirectional communication, connection handshakes, and event-based messaging.
- **WebRTC**: Powers the peer-to-peer engine for direct media (Audio/Video) streaming and high-speed data channels without intermediate server processing.
- **Backend**: Node.js and Express, utilizing `bcrypt` for secure authentication and `engine.io` for robust transport management.
- **Frontend**: Modern JavaScript architecture leveraging `@humanfs` for runtime-agnostic filesystem abstractions and `@humanwhocodes/module-importer` for seamless ESM/CJS compatibility.
- **Utilities**: Specialized libraries like `get-proto` for prototype management and `es-errors` for standardized error handling.

## License

This project is licensed under the MIT License.