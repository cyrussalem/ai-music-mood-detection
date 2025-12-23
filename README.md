# Show Lighting Controller

A machine learning-based system that analyzes music in real-time to determine the appropriate lighting mood and BPM for stage lighting control.

## Setup

### Prerequisites
- Python 3.11 or higher
- pip (Python package manager)
- Git
- Node.js 22.x or higher
- npm (Node package manager)

### Installation

1. Clone the repository from Bitbucket:
```bash
git clone https://bitbucket.org/your-username/show-lighting-controller.git
cd show-lighting-controller
```

2. Create and activate a virtual environment (recommended):
```bash
# Windows
python -m venv venv
.\venv\Scripts\activate

# Linux/Mac
python -m venv venv
source venv/bin/activate
```

3. Install required packages:
```bash
pip install -r requirements.txt
```

4. Install web application dependencies:
```bash
# webserver dependenciecs
cd web-app
npm install

# web frontend dependencies
cd angular-ui
npm install

# install angular cli globally
npm install -g @angular/cli@latest
ng build
```

## Components

### 1. Music Data Collector (`music-data-collector.py`)

This script is used to collect training data for the machine learning model. It records audio samples and allows you to label them with different lighting moods.

Key features:
- Records 1-second audio samples
- Supports multiple lighting mood categories:
  - Silence
  - Intro
  - Buildup
  - Breakdown
- Saves audio samples in WAV format
- Maintains a counter to track the number of samples collected

Usage:
```bash
python music-data-collector.py
```

### 2. Music Data Preprocessor (`music-data-preprocessor.py`)

Processes the collected audio data to extract MFCC (Mel-frequency cepstral coefficients) features, which are used to train the machine learning model.

Features:
- Extracts MFCC features from audio samples
- Processes audio at 22050 Hz sample rate
- Creates a JSON file containing:
  - MFCC features
  - Labels
  - Mapping of mood categories

Usage:
```bash
python music-data-preprocessor.py
```

### 3. Model Training (`lighting-mood-classifier-train-rnn-lstm.py`)

Trains an RNN-LSTM model using the preprocessed data to classify music into different lighting moods.

Features:
- Uses TensorFlow/Keras for model training
- Implements an RNN-LSTM architecture
- Includes model evaluation and visualization
- Saves the trained model for later use

Usage:
```bash
python lighting-mood-classifier-train-rnn-lstm.py
```

### 4. Real-time Music Analysis (`lighting-mood-classifier.py`)

The main application that analyzes incoming music in real-time and determines the appropriate lighting mood and BPM.

Features:
- Real-time audio analysis at 1-second intervals
- Detects:
  - Lighting mood (silence, intro, buildup, breakdown)
  - BPM (beats per minute)
  - Sudden musical changes
- Can communicate with lighting control systems
- Provides web server integration for status updates

Usage:
```bash
python lighting-mood-classifier.py
```

### 5. Web Application

The web application consists of two parts:
1. Node.js backend server
2. Angular frontend

#### Backend Server
The Node.js server runs on port 8080 and provides the API endpoints for the frontend.

Features:
- Express.js server
- WebSocket support for real-time updates
- State management using XState

To start the angular server:
```bash
cd web-app/angular-ui
ng build
npm start
```

To start the Node server:
```bash
cd web-app
npm start
```

#### Frontend
The Angular frontend provides a user interface for monitoring and controlling the lighting system.

To build and serve the frontend:
```bash
cd web-app/angular-ui
ng serve
```

The frontend will be available at `http://localhost:4200`

## Project Structure

```
show-lighting-controller/
├── music-data-set/           # Raw audio samples
├── preprocessed-data/        # Processed MFCC features
├── saved-models/            # Trained model files
├── settings/                # Configuration files
├── web-app/                 # Web application
│   ├── angular-ui/         # Angular frontend
│   └── server.js           # Node.js backend
├── music-data-collector.py
├── music-data-preprocessor.py
├── lighting-mood-classifier-train-rnn-lstm.py
├── lighting-mood-classifier.py
└── requirements.txt
```

## Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Create a Pull Request

## License

[Add your license information here]
