"use client";

import { useState, useEffect, useRef } from "react";

export default function VoiceToText() {
  const [text, setText] = useState<string>("");
  const [interimText, setInterimText] = useState<string>("");
  const [isListening, setIsListening] = useState<boolean>(false);
  const [status, setStatus] = useState<string>("Click Start to begin speaking");

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setStatus("Speech recognition not supported in this browser");
        return;
      }

      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let interim = "";
        let final = text;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcript + " ";
          } else {
            interim += transcript;
          }
        }

        setText(final);
        setInterimText(interim);
      };

      recognitionRef.current.onstart = () => {
        setStatus("Voice recognition active. Speak now.");
        setIsListening(true);
      };

      recognitionRef.current.onend = () => {
        // Auto-restart if still listening
        if (isListening) {
          recognitionRef.current.start();
        } else {
          setStatus("Voice recognition stopped.");
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        setStatus(
          event.error === "no-speech"
            ? "No speech detected."
            : `Error: ${event.error}`
        );
        setIsListening(false);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [text]);

  const startListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
  };

  const stopListening = () => {
    setIsListening(false); // Set to false first
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const clearText = () => {
    setText("");
    setInterimText("");
    setStatus("Text cleared. Click Start to begin speaking.");
  };

  return (
    <div
      style={{
        maxWidth: "800px",
        margin: "0 auto",
        padding: "20px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <h1>Real-time Speech Recognition</h1>

      <div
        style={{
          width: "100%",
          minHeight: "200px",
          border: "1px solid #ccc",
          padding: "10px",
          marginBottom: "20px",
          borderRadius: "5px",
          whiteSpace: "pre-wrap",
          overflowY: "auto",
        }}
      >
        {text}
        <span style={{ color: "#999" }}>{interimText}</span>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={startListening}
          disabled={isListening}
          style={{
            ...buttonStyle,
            backgroundColor: isListening ? "#cccccc" : "#4CAF50",
            cursor: isListening ? "not-allowed" : "pointer",
          }}
        >
          Start
        </button>
        <button
          onClick={stopListening}
          disabled={!isListening}
          style={{
            ...buttonStyle,
            backgroundColor: !isListening ? "#cccccc" : "#4CAF50",
            cursor: !isListening ? "not-allowed" : "pointer",
          }}
        >
          Stop
        </button>
        <button onClick={clearText} style={buttonStyle}>
          Clear
        </button>
      </div>

      <div
        style={{
          padding: "10px",
          backgroundColor: "#f8f8f8",
          borderRadius: "5px",
        }}
      >
        {status}
      </div>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: "10px 20px",
  fontSize: "16px",
  backgroundColor: "#4CAF50",
  color: "white",
  border: "none",
  borderRadius: "5px",
};
