"use client";

import { useEffect, useRef } from "react";
import * as cocoSsd from "@tensorflow-models/coco-ssd";
import "@tensorflow/tfjs";

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const runDetection = async () => {
    const doesExist = navigator.mediaDevices?.getUserMedia({ video: true });
    if (!doesExist) return alert("Camera not found");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user" },
      });
      videoRef.current.srcObject = stream;

      // console.log("stream data", stream);

      await new Promise((resolve) => {
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          resolve();
        };
      });

      //load model
      const model = await cocoSsd.load();
      detectFrame(videoRef.current, model);
      console.log("load model", model);
    } catch (error) {
      console.log(error);
    }
  };

  const detectFrame = (video, model) => {
    model.detect(video).then((predections) => {
      renderPredections(predections);
      requestAnimationFrame(() => {
        detectFrame(video, model);
      });
    });
  };

  const renderPredections = (predections) => {
    // console.log(predections, "predections");
    const context = canvasRef.current.getContext("2d");
    context.clearRect(0, 0, context.canvas.width, context.canvas.height);

    const font = "16px sans-serif";
    context.font = font;
    context.textBaseline = "top";

    predections?.forEach((pred) => {
      const [x, y, width, height] = pred.bbox;

      context.strokeStyle = "#18fe34";
      context.lineWidth = 4;
      context.strokeRect(x, y, width, height);

      context.fillStyle = "#18fe34";
      const textWidth = context.measureText(pred.class).width;
      context.fillRect(x, y, textWidth + 4, parseInt(font, 10) + 4);

      context.fillStyle = "#000000";
      context.fillText(pred.class, x, y);
    });
  };

  useEffect(() => {
    runDetection();
  }, []);
  return (
    <div className="relative h-screen flex justify-center bg-indigo-300 items-center">
      <video
        ref={videoRef}
        className="absolute left-1/2 top-1/2 rounded-md -translate-1/2"
        height={350}
        width={500}
        autoPlay
      />
      <canvas
        ref={canvasRef}
        className="absolute left-1/2 top-1/2 -translate-1/2"
        height={350}
        width={500}
      />
    </div>
  );
}
