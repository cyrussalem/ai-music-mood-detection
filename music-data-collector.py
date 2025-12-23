import pyaudio
import wave
import logging
import threading
import json
import os

# Lighting moods

# Calm - c
# Mini bursts (strobe) - mb
# Buildup euphoric - bu
# Buildup drum heavy - bd
# Silence - s
# BPM heavy intro - ib
# Main part BPM heavy - mb

# log format
format = "%(asctime)s: %(message)s"

settings_file = "settings/data-collection-settings.json"
logging.basicConfig(format=format, level=logging.INFO, datefmt="%H:%M:%S")

DURATION = 1
audio = pyaudio.PyAudio()
data_frames = []
counter = 0
lighting_moods = ["silence", "intro", "buildup", "breakdown"]
lighting_moods_short = ["1", "2", "3", "4"]

# starting with silent
user_lighting_mood_input = '1'

def get_song_section_folder_from_input(user_mood_input):
    for i in range(len(lighting_moods_short)):
        if user_mood_input == lighting_moods_short[i]:
            return lighting_moods[i]

    return "unknown"


def listen_to_music():
    logging.info("Listening to music...")
    stream = audio.open(format=pyaudio.paInt16, channels=1, rate=44100, input=True, frames_per_buffer=1024)

    # try:
    while True:
        data = stream.read(1024)
        data_frames.append(data)
        if len(data_frames) >= (44100 / 1024) * DURATION:
            global user_lighting_mood_input
            save_file(user_lighting_mood_input)
    # except KeyboardInterrupt:
    #     pass
    #
    # stream.stop_stream()
    # stream.close()
    # audio.terminate()


def capture_lighting_mood():
    while True:
        print('Capture expected lighting mood:')
        global user_lighting_mood_input
        user_lighting_mood_input = input()

        print("MOOD: {}".format(get_song_section_folder_from_input(user_lighting_mood_input)))


def save_file(user_mood_input):
    global counter
    counter = counter + 1

    dir_name = "music-data-set/{}/".format(get_song_section_folder_from_input(user_mood_input))
    if not os.path.exists(dir_name):
        os.makedirs(dir_name)

    file_name = dir_name + "song_recording-{}.wav".format(counter)
    # logging.info("Saving file {}...".format(file_name))
    sound_file = wave.open(file_name, "wb")
    sound_file.setnchannels(1)
    sound_file.setsampwidth(audio.get_sample_size(pyaudio.paInt16))
    sound_file.setframerate(44100)
    sound_file.writeframes(b''.join(data_frames))
    sound_file.close()
    # clear frames
    data_frames.clear()

    save_history_settings()


def load_settings():
    global counter
    logging.info("Reading settings...!\n")
    with open(settings_file) as json_file:
        data = json.load(json_file)

        counter = data["counter"]
        logging.info("Starting from counter: {}\n".format(counter))


def save_history_settings():
    global counter
    settings = {"counter": counter}

    with open(settings_file, 'w') as json_file:
        json.dump(settings, json_file)

    with open(settings_file) as json_file:
        data = json.load(json_file)

        counter = data["counter"]
        # logging.info("Counter: {}\n".format(counter))


if __name__ == "__main__":
    logging.info("Welcome to music lighting mood capture!\n")

    load_settings()

    capture_mood_thread = threading.Thread(target=capture_lighting_mood, args=())
    music_listen_thread = threading.Thread(target=listen_to_music, args=())

    music_listen_thread.start()

    capture_mood_thread.start()
