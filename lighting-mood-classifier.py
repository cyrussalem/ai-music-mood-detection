import time
import json
import numpy as np
from sklearn.model_selection import train_test_split
from tensorflow.keras.models import load_model
import tensorflow.keras as keras
import matplotlib.pyplot as plt
import lightControllerCommunicator as light_controller
import webServerConnector as webserver_connector
import math
import librosa, librosa.display
from collections import Counter

import pyaudio
import wave
import logging
import threading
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
logging.basicConfig(format=format, level=logging.INFO, datefmt="%H:%M:%S")

DURATION = 1
SAMPLE_RATE = 22050
SHORT_DURATION = 0.2  # measured in seconds
RECORDING_DURATION = 10  # measured in seconds
LONG_DURATION = 3  # measured in seconds
SAMPLES_PER_TRACK = SAMPLE_RATE * DURATION

audio = pyaudio.PyAudio()
recording_data_frames = []
data_frames = []
short_data_frames = []
long_data_frames = []
lighting_mood_data_frames = []
short_period_data_frames = []
counter = 0
lighting_moods = []
avg_amp_env_list = []
current_time = 0
last_sample_time = 0
beat_time = 0
tempo = 0
predicted_lighting_moods = []
lighting_mood = "silence"
fast_mood_change = 'NONE'

prev_beat_time = 0
prev_tempo = 0
prev_lighting_mood = "silence"
prev_fast_mood_change = 'NONE'

DATASET_PATH = "preprocessed-data/data.json"
SAVE_MODEL_PATH = "saved-models/model1.h5"
SAVE_MODEL_PATH_CNN = "saved-models/model1-cnn.h5"
SAVE_MODEL_PATH_RNN_LSTM = "saved-models/model1-rnn-lstm.h5"


def save_recording_snippet(audio_data):
    logging.info("save_recording_snippet...")

    # todo trying to write to the linux dir. Fix when you run the application in one place
    dir_name = "./web-app/angular-ui/dist/angular-ui/browser/assets/"
    if not os.path.exists(dir_name):
        os.makedirs(dir_name)

    file_name = dir_name + "input-audio.wav"
    # logging.info("Saving file {}...".format(file_name))
    sound_file = wave.open(file_name, "wb")
    sound_file.setnchannels(1)
    sound_file.setsampwidth(audio.get_sample_size(pyaudio.paInt16))
    sound_file.setframerate(SAMPLE_RATE)
    sound_file.writeframes(b''.join(audio_data))
    sound_file.close()


def listen_to_music():
    global current_time
    global last_sample_time
    global lighting_mood
    logging.info("Listening to music...")
    stream = audio.open(format=pyaudio.paInt16, channels=1, rate=SAMPLE_RATE, input=True, frames_per_buffer=1024)

    # try:
    while True:
        # print("while loop")
        data = stream.read(1024)
        # print("stream collected")
        data_frames.append(np.frombuffer(data, dtype=np.int16))
        short_data_frames.append(np.frombuffer(data, dtype=np.int16))
        long_data_frames.append(np.frombuffer(data, dtype=np.int16))
        recording_data_frames.append(data)
        current_time = current_milli_time()
        # print("start processing: {}".format(current_time))
        if last_sample_time == 0:
            last_sample_time = current_time

        if len(short_data_frames) >= (SAMPLE_RATE / 1024) * SHORT_DURATION:
            analyse_sudden_musical_changes()
            send_message_to_server_if_needed()
            # if fast_mood_change:
            #     light_controller.set_lighting_mode(False, fast_mood_change)
            # clear frames
            short_data_frames.clear()
        if len(data_frames) >= (SAMPLE_RATE / 1024) * DURATION and current_time - last_sample_time > 200:
            print("len(data_frames): {}".format(len(data_frames)))
            print("current_time: {}".format(current_time))
            print("last_sample_time: {}".format(last_sample_time))
            last_sample_time = current_time
            predicted_lighting_moods.append(predict_lighting_mood(num_segments=1))
            print("predicted_lighting_moods: {}".format(predicted_lighting_moods))
            if len(predicted_lighting_moods) > 4:
                # Find the most common mood in the list
                most_common_mood, _ = Counter(predicted_lighting_moods).most_common(1)[0]                
                print("most_common_mood: {}".format(most_common_mood))
                lighting_mood = most_common_mood
                send_message_to_server_if_needed()
                predicted_lighting_moods.clear()

            # keep the recording length below the 30 second recording duration
            if len(recording_data_frames) > (SAMPLE_RATE / 1024) * RECORDING_DURATION:
                # logging.info("total size {} greater than {}. removing {}".format(len(recording_data_frames), (SAMPLE_RATE / 1024) * RECORDING_DURATION, round((SAMPLE_RATE / 1024) * DURATION)))
                del recording_data_frames[:round((SAMPLE_RATE / 1024) * DURATION)]
                # logging.info("new size {}".format(len(recording_data_frames)))
            save_recording_snippet(recording_data_frames)
            
            # Maintain maximum length for data_frames instead of clearing
            max_data_frames_length = int((SAMPLE_RATE / 1024) * DURATION * 5)
            print("max_data_frames_length: {}".format(max_data_frames_length))
            print("len(data_frames): {}".format(len(data_frames)))
            if len(data_frames) > max_data_frames_length:
                print("Removing older items to maintain the maximum length")
                # Remove older items to maintain the maximum length
                items_to_remove = len(data_frames) - max_data_frames_length
                del data_frames[:items_to_remove]
        if len(long_data_frames) >= (SAMPLE_RATE / 1024) * LONG_DURATION:
            analyse_bpm_data(num_segments=1)
            send_message_to_server_if_needed()
            # clear frames
            print("clearing long_data_frames")
            long_data_frames.clear()
            # light_controller.set_lighting_mode(lighting_mood, False)



    # except KeyboardInterrupt:
    #     pass
    #
    # stream.stop_stream()
    # stream.close()
    # audio.terminate()


def send_message_to_server_if_needed():
    print("send_message_to_server_if_needed")
    global lighting_mood
    global fast_mood_change
    global tempo
    global beat_time

    global prev_lighting_mood
    global prev_fast_mood_change
    global prev_tempo
    global prev_beat_time

    if prev_lighting_mood != lighting_mood or prev_fast_mood_change != fast_mood_change or prev_tempo != tempo or prev_beat_time != beat_time:
        print("sending...")
        webserver_connector.send_message({
            "mood": lighting_mood,
            "fastMoodChange": fast_mood_change,
            "bpm": float(tempo),  # Ensure tempo is JSON serializable
            "beatTime": float(beat_time)  # Ensure beatTime is JSON serializable
        })
        print("sending DONE")
        prev_lighting_mood = lighting_mood
        prev_fast_mood_change = fast_mood_change
        prev_tempo = tempo
        prev_beat_time = beat_time


def current_milli_time():
    return round(time.time_ns() / 1000000)


def load_available_lighting_moods():
    global lighting_moods
    with open(DATASET_PATH) as json_file:
        data = json.load(json_file)

        lighting_moods = data["mapping"]
        logging.info("Available lighting moods {}\n".format(lighting_moods))


# calculate the amplitude envelope
def amplitude_envelope(signal, frame_size, hop_length):
    return np.array([max(signal[i:i + frame_size]) for i in range(0, signal.size, hop_length)])


def analyse_sudden_musical_changes(hop_length=512):
    # print("Analysing sudden music changes...")
    global avg_amp_env_list
    global short_data_frames
    global fast_mood_change

    sample_audio_numpy_array = np.hstack(short_data_frames)

    sample_duration = 1 / SAMPLE_RATE
    # print(f"Duration of 1 sample is: {sample_duration:.6f} seconds")

    duration = sample_duration * len(sample_audio_numpy_array)
    # print(f"Duration of signal is: {duration:.2f} seconds")

    ae_audio_sample = amplitude_envelope(sample_audio_numpy_array, 1024, hop_length)

    # print("avg ae: {}".format(np.average(ae_audio_sample)))
    avg_amp_env_list.append(np.average(ae_audio_sample))
    # print("avg list: {}".format(avg_amp_env_list))

    if len(avg_amp_env_list) > 30:
        avg_amp_env_list = avg_amp_env_list[-30:]

    if len(avg_amp_env_list) < 30:
        return

    last_three_items = avg_amp_env_list[-3:]
    a_little_before_last_three = avg_amp_env_list[15:26]

    avg_of_last_three = sum(last_three_items) / len(last_three_items)
    avg_of_before_last_three = sum(a_little_before_last_three) / len(a_little_before_last_three)

    # print("avg_of_last_three: {}".format(avg_of_last_three))
    # print("avg_of_before_last_three: {}".format(avg_of_before_last_three))

    if avg_of_last_three - avg_of_before_last_three > 4800:
        print("PUUUUUUUUUUUMP!!!!!!!!!!!!!!!!!!!!!!!")
        fast_mood_change = 'INTENSE_RISE'
        return
    if avg_of_before_last_three - avg_of_last_three > 4800:
        print("DUUUUUUUUUUUMP---------------------")
        fast_mood_change = 'INTENSE_FALL'
        return
    fast_mood_change = 'NONE'

    # frames = range(0, ae_audio_sample.size)
    # t = librosa.frames_to_time(frames, hop_length=hop_length)
    # plt.figure(figsize=(15, 17))
    # # plt.subplot(1, 1, 1)
    # librosa.display.waveshow(sample_audio_numpy_array)
    # plt.plot(t, ae_audio_sample, color="r")
    # plt.title("Sample Audio")
    # plt.ylim((-1, 1))
    #
    # plt.show()


def analyse_bpm_data(hop_length=512, num_segments=5):
    global current_time
    global beat_time
    global tempo
    global lighting_mood

    num_samples_per_segment = int(SAMPLES_PER_TRACK / num_segments)
    expected_num_mfcc_vectors_per_segment = math.ceil(num_samples_per_segment / hop_length)

    for s in range(num_segments):
        # Calculate the number of frames needed for one segment
        frames_per_segment = int(num_samples_per_segment / 1024)
        
        # For the most recent segment, use the last frames_per_segment frames
        start_sample = max(0, len(long_data_frames) - frames_per_segment)
        finish_sample = len(long_data_frames)

        # Convert the list of numpy-arrays into a 1D array (column-wise)
        sample_audio_numpy_array = np.hstack(long_data_frames[start_sample:finish_sample])

        tempo, beats = librosa.beat.beat_track(y=np.float32(sample_audio_numpy_array) / 32767.0, sr=SAMPLE_RATE, hop_length=hop_length)
        print("TEMPO: {}".format(tempo))
        print("beats: {}".format(beats))
        now = current_milli_time()
        print("now: {}".format(now))
        beat_times = librosa.frames_to_time(beats, sr=SAMPLE_RATE)
        print("beat_times: {}".format(beat_times))
        if len(beat_times) > 1:
            beat_time = beat_times[0] * 1000 + now
            print("beat_time: {}".format(beat_time))
        else:
            # setting tempo to zero since it is not trusted
            tempo = 0
            beat_time = 0

def predict_lighting_mood(n_mfcc=13, n_fft=2048, hop_length=512, num_segments=5):
    # logging.info("Predicting lighting mood...")
    global current_time
    global beat_time
    global tempo
    global lighting_mood

    num_samples_per_segment = int(SAMPLES_PER_TRACK / num_segments)
    expected_num_mfcc_vectors_per_segment = math.ceil(num_samples_per_segment / hop_length)
    print("num_samples_per_segment: {}".format(num_samples_per_segment))
    print("expected_num_mfcc_vectors_per_segment: {}".format(expected_num_mfcc_vectors_per_segment))

    for s in range(num_segments):
        # Calculate the number of frames needed for one segment
        frames_per_segment = int(num_samples_per_segment / 1024)
        
        # For the most recent segment, use the last frames_per_segment frames
        start_sample = max(0, len(data_frames) - frames_per_segment - 1)
        finish_sample = len(data_frames)
        
        print("start_sample: {}".format(start_sample))
        print("finish_sample: {}".format(finish_sample))
        print("len(data_frames): {}".format(len(data_frames)))

        # Convert the list of numpy-arrays into a 1D array (column-wise)
        sample_audio_numpy_array = np.hstack(data_frames[start_sample:finish_sample])

        # tempo, beats = librosa.beat.beat_track(y=sample_audio_numpy_array, sr=SAMPLE_RATE)
        # beat_times = librosa.frames_to_time(beats, sr=SAMPLE_RATE)
        # # print("TEMPO: {}".format(tempo))
        # # print("beats: {}".format(beats))
        # # print("beat_times: {}".format(beat_times))
        # if len(beat_times) > 1:
        #     beat_time = beat_times[0] * 1000 + current_time
        # else:
        #     # setting tempo to zero since it is not trusted
        #     tempo = 0
        #     beat_time = 0

        # print("BEAT TIME: {}".format(beat_time))

        # sample_duration = 1 / SAMPLE_RATE
        # print(f"Duration of 1 sample is: {sample_duration:.6f} seconds")
        #
        # duration = sample_duration * len(sample_audio_numpy_array)
        # print(f"Duration of signal is: {duration:.2f} seconds")
        #
        # ae_audio_sample = amplitude_envelope(sample_audio_numpy_array, 1024, 512)
        #
        # frames = range(0, ae_audio_sample.size)
        # t = librosa.frames_to_time(frames, hop_length=512)
        # plt.figure(figsize=(15, 17))
        # # plt.subplot(1, 1, 1)
        # librosa.display.waveshow(sample_audio_numpy_array)
        # plt.plot(t, ae_audio_sample, color="r")
        # plt.title("Sample Audio")
        # plt.ylim((-1, 1))
        #
        # plt.show()

        # visualize amplitude envelop

        # plot wave form
        # librosa.display.waveplot(sample_audio_numpy_array, sr=SAMPLE_RATE)
        # plt.xlabel("Time")
        # plt.xlabel("Amplitude")
        # plt.show()

        # plot log spectrogram
        # stft = librosa.core.stft(sample_audio_numpy_array, hop_length=hop_length, n_fft=n_fft)
        # spectrogram = np.abs(stft)
        #
        # log_spectrogram = librosa.amplitude_to_db(spectrogram)
        # librosa.display.specshow(log_spectrogram, sr=SAMPLE_RATE, hop_length=hop_length)
        # plt.xlabel("Time")
        # plt.ylabel("Frequency")
        # plt.colorbar()
        # plt.show()

        # plot mfcc
        mfcc = librosa.feature.mfcc(y=np.float32(sample_audio_numpy_array) / 32767.0,
                                    sr=SAMPLE_RATE,
                                    n_fft=n_fft,
                                    n_mfcc=n_mfcc,
                                    hop_length=hop_length)
        # But why?
        mfcc = mfcc.T

        # librosa.display.specshow(mfcc, sr=SAMPLE_RATE, hop_length=hop_length)
        # plt.xlabel("Time")
        # plt.ylabel("MFCC")
        # plt.colorbar()
        # plt.show()

        mfcc_trimmed = mfcc[0:expected_num_mfcc_vectors_per_segment]
        # print("mfcc_trimmed: {}".format(mfcc_trimmed))
        print("len(mfcc_trimmed): {}".format(len(mfcc_trimmed)))
        print("expected_num_mfcc_vectors_per_segment: {}".format(expected_num_mfcc_vectors_per_segment))

        # store mfcc for segment if it has the expected length
        if len(mfcc_trimmed) == expected_num_mfcc_vectors_per_segment:
            mfcc_list = np.array(mfcc_trimmed, dtype=np.float32)  # Ensure mfcc_list is a NumPy array
            mfcc_list = np.expand_dims(mfcc_list, axis=0)  # Add batch dimension
            # print("Evaluating mood")
            predictions = model.predict(mfcc_list)
            # print("predictions shape:", predictions)
            classes = np.argmax(predictions, axis=1)
            print("LIGHTING MOOD: {}".format(lighting_moods[classes[0]]))
            return lighting_moods[classes[0]]

            # data["mfcc"].append(mfcc.tolist())
            # data["labels"].append(i - 1)
            # print("{} segment:{}".format(file_path, s + 1))



if __name__ == "__main__":
    logging.info("Welcome to music lighting mood processor.\n")

    load_available_lighting_moods()

    logging.info("Loading Neural Network Model...\n")
    model = load_model(SAVE_MODEL_PATH_RNN_LSTM)
    model.summary()

    # light_controller.connect_to_controller('AI-Controller', "test")
    # webserver_connector.connect_to_server()

    music_listen_thread = threading.Thread(target=listen_to_music, args=())

    music_listen_thread.start()

    # print("EVAL\n\n")
    # predictions = model.predict(inputs_test[:10])
    # print("predictions shape:", predictions)
    # classes = np.argmax(predictions, axis=1)
    # print(classes)
