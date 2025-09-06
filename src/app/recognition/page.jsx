"use client";
import React, { useState } from "react";
import "@tensorflow/tfjs";
import * as mobilenet from "@tensorflow-models/mobilenet";

const Recognize = () => {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState(null);

  const handleImgChange = (e) => {
    const file = e.target.files[0];
    //  console.log("file", file);
    const imageUrl = URL.createObjectURL(file);
    setImageUrl(imageUrl);
  };

  const handleClassify = async () => {
    setLoading(true);
    try {
      const imgElement = document.querySelector("#uploaded-img");
      const model = await mobilenet.load();
      const prediction = await model.classify(imgElement);
      setPredictions(prediction);
      // console.log(prediction, "mobilenet prediction");
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="h-screen w-full bg-indigo-400 flex flex-col gap-4 justify-center items-center">
        <label htmlFor="img" className="">
          <span className="border border-dashed rounded-md p-2 cursor-pointer">
            Uplaod Image
          </span>
          <input
            type="file"
            id="img"
            accept="image/*"
            onChange={handleImgChange}
            hidden
          />
        </label>
        {imageUrl && (
          <>
            <img
              id="uploaded-img"
              src={imageUrl}
              alt="Image"
              className="w-[300px] rounded-md"
            />
            <button
              className="px-4 py-2 rounded bg-gray-400/40 cursor-pointer"
              onClick={handleClassify}
            >
              {loading ? "analyzing..." : "Classify"}
            </button>
          </>
        )}
        {predictions && predictions?.map((dt) => <p>{dt.className}</p>)}
      </div>
    </>
  );
};

export default Recognize;
