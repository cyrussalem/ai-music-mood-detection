import requests
import json

# Define the URL of the endpoint you want to post to
url = 'http://localhost:8080/ai-music-status'  # replace with your actual URL

# Create the JSON object to be posted
data = {
    'bpm': 120,
    'musicMood': 'happy',
    'inputVolume': 75
}

def send_message(message):
    # Convert the dictionary to a JSON string
    json_data = json.dumps(message)

    # Make the POST request with the JSON data
    response = requests.post(url, headers={'Content-Type': 'application/json'}, data=json_data)

    # Check if the request was successful
    if response.status_code == 200:
        # Parse the JSON response
        response_data = response.json()

        # Extract the inputVolume from the response
        input_volume = response_data.get('inputVolume')

        # Print the inputVolume
        print(f'Input Volume: {input_volume}')
    else:
        print(f'Failed to post data. Status code: {response.status_code}, Response: {response.text}')
