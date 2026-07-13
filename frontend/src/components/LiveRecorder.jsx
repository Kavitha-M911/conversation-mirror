import React, { useRef, useState, useEffect, useCallback } from "react";
import { Mic, Square, AlertCircle } from "lucide-react";
import { LiveAudioVisualizer } from "react-audio-visualize";

const FILLER_WORDS = [
  "um",
  "uh",
  "like",
  "you know",
  "so",
  "actually",
  "basically",
  "literally",
  "i mean",
  "right",
  "kind of",
  "sort of",
];

function countFillers(text) {
  const lower = text.toLowerCase();
  let total = 0;

  for (const fw of FILLER_WORDS) {
    const regex = new RegExp(`\\b${fw.replace(" ", "\\s+")}\\b`, "g");
    const matches = lower.match(regex);

    if (matches) total += matches.length;
  }

  return total;
}

export default function LiveRecorder({ onRecordingComplete }) {
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);

  const [liveTranscript, setLiveTranscript] = useState("");
  const [liveWordCount, setLiveWordCount] = useState(0);
  const [liveFillerCount, setLiveFillerCount] = useState(0);

  const [permissionError, setPermissionError] = useState("");
  const [speechSupported, setSpeechSupported] = useState(true);

  const [fileName, setFileName] = useState("");

  // NEW
  const [mediaRecorder, setMediaRecorder] = useState(null);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const streamRef = useRef(null);

  const recognitionRef = useRef(null);

  const transcriptRef = useRef("");

  const timerRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
    }

    return () => {
      stopEverything();
    };
  }, []);

  function stopEverything() {
    if (timerRef.current) clearInterval(timerRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");

    const secs = (seconds % 60)
      .toString()
      .padStart(2, "0");

    return `${mins}:${secs}`;
  };
    const startRecording = useCallback(async () => {
    setPermissionError("");
    setSeconds(0);
    setLiveTranscript("");
    setLiveWordCount(0);
    setLiveFillerCount(0);

    transcriptRef.current = "";
    chunksRef.current = [];

    let stream;

    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
    } catch (err) {
      setPermissionError(
        "Microphone permission denied. Please allow microphone access."
      );
      return;
    }

    streamRef.current = stream;

    const mimeType = MediaRecorder.isTypeSupported("audio/webm")
      ? "audio/webm"
      : "audio/ogg";

    const recorder = new MediaRecorder(stream, {
      mimeType,
    });

    mediaRecorderRef.current = recorder;
    setMediaRecorder(recorder);

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, {
        type: mimeType,
      });

      const extension = mimeType.includes("webm")
        ? "webm"
        : "ogg";

      const file = new File(
        [blob],
        `live-recording-${Date.now()}.${extension}`,
        {
          type: mimeType,
        }
      );

      setFileName(file.name);

      if (onRecordingComplete) {
        onRecordingComplete(file);
      }

      stopEverything();
    };

    recorder.start();

    setIsRecording(true);

    timerRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let finalTranscript = transcriptRef.current;
        let interimTranscript = "";

        for (
          let i = event.resultIndex;
          i < event.results.length;
          i++
        ) {
          const transcript =
            event.results[i][0].transcript;

          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }

        transcriptRef.current = finalTranscript;

        const combined =
          finalTranscript + interimTranscript;

        setLiveTranscript(combined);

        const words = combined
          .trim()
          .split(/\s+/)
          .filter(Boolean);

        setLiveWordCount(words.length);

        setLiveFillerCount(
          countFillers(combined)
        );
      };

      recognition.onerror = () => {};

      recognition.start();

      recognitionRef.current = recognition;
    }
  }, [onRecordingComplete]);

  const stopRecording = () => {
    if (
      mediaRecorderRef.current &&
      isRecording
    ) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };
    return (
    <div className="border-2 border-dashed rounded-xl p-8 text-center border-gray-300 dark:border-gray-700">

      {!isRecording && !fileName && (
        <>
          <button
            onClick={startRecording}
            className="w-24 h-24 rounded-full bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center mx-auto shadow-xl transition-all duration-300 hover:scale-105"
          >
            <Mic size={34} />
          </button>

          <h2 className="mt-5 text-xl font-bold text-gray-900 dark:text-white">
            Start Live Recording
          </h2>

          <p className="text-gray-500 mt-2">
            Click the microphone and start speaking.
          </p>
        </>
      )}

      {isRecording && (
        <>

          <div className="relative w-24 h-24 mx-auto">

            <div className="absolute inset-0 rounded-full bg-red-500 opacity-40 animate-ping"></div>

            <button
              onClick={stopRecording}
              className="relative w-24 h-24 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-xl"
            >
              <Square fill="white" size={28} />
            </button>

          </div>

          <h2 className="mt-6 text-3xl font-mono font-bold text-gray-900 dark:text-white">
            {formatTime(seconds)}
          </h2>

          <p className="text-red-500 font-semibold mt-2">
            🔴 Recording...
          </p>

          {mediaRecorder && (
            <div className="mt-8 flex justify-center">

              <LiveAudioVisualizer
                mediaRecorder={mediaRecorder}
                width={550}
                height={90}
                barWidth={4}
                gap={2}
              />

            </div>
          )}

          <div className="grid grid-cols-2 gap-5 mt-8">

            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-5">

              <h3 className="font-semibold mb-3">
                Words Spoken
              </h3>

              <p className="text-3xl font-bold text-blue-600">
                {liveWordCount}
              </p>

            </div>

            <div className="bg-gray-100 dark:bg-gray-800 rounded-xl p-5">

              <h3 className="font-semibold mb-3">
                Filler Words
              </h3>

              <p className="text-3xl font-bold text-orange-500">
                {liveFillerCount}
              </p>

            </div>

          </div>

          <div className="mt-8 rounded-xl bg-gray-100 dark:bg-gray-800 p-6 text-left">

            <h3 className="font-bold text-lg mb-3">
              📝 Live Transcript
            </h3>

            <p className="text-gray-700 dark:text-gray-300 leading-7 min-h-[120px]">

              {liveTranscript || "Start speaking..."}

            </p>

          </div>

        </>
      )}
            {!isRecording && fileName && (
        <div className="mt-6">
          <p className="text-green-600 font-semibold">
            ✅ Recording Saved
          </p>

          <p className="text-gray-600 dark:text-gray-300 mt-2">
            {fileName}
          </p>

          <button
            onClick={startRecording}
            className="mt-5 px-5 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition"
          >
            Record Again
          </button>
        </div>
      )}

      {permissionError && (
        <div className="mt-6 flex justify-center items-center gap-2 text-red-600">
          <AlertCircle size={18} />
          <span>{permissionError}</span>
        </div>
      )}

      {!speechSupported && (
        <div className="mt-6 text-amber-600 text-sm">
          ⚠️ Live speech transcription is not supported in this browser.
          <br />
          Please use the latest version of Google Chrome or Microsoft Edge.
        </div>
      )}
    </div>
  );
}