import React, { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import { UserProvider } from "./components/UserContext";
import UserForm from "./components/UserForm";
import Question from "./components/Question";
import Results from "./components/Results";

const questions = [
  {
    question: "What's your favorite color?",
    options: ["Red 🔴", "Blue 🔵", "Green 🟢", "Yellow 🟡"],
  },
  {
    question: "Which activity sounds most appealing?",
    options: ["Hiking 🥾", "Swimming 🏊", "Flying 🪁", "Bonfire 🔥"],
  },
  {
    question: "Pick a pet.",
    options: ["Dog 🐶", "Cat 🐱", "Bird 🐦", "Lizard 🦎"],
  },
];

const keywords = {
  Fire: "fire",
  Water: "water",
  Earth: "earth",
  Air: "air",
};

const elements = {
  "Red 🔴": "Fire",
  "Bonfire 🔥": "Fire",
  "Lizard 🦎": "Fire",
  "Blue 🔵": "Water",
  "Swimming 🏊": "Water",
  "Dog 🐶": "Water",
  "Green 🟢": "Earth",
  "Hiking 🥾": "Earth",
  "Cat 🐱": "Earth",
  "Yellow 🟡": "Air",
  "Flying 🪁": "Air",
  "Bird 🐦": "Air",
};

export default function App() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [element, setElement] = useState("");
  const [artwork, setArtwork] = useState(null);

  function handleAnswer(answer) {
    setAnswers([...answers, answer]);
    setCurrentQuestionIndex(currentQuestionIndex + 1);
  }

  function determineElement(answers) {
    const counts = {};
    answers.forEach(function(answer) {
      const el = elements[answer];
      counts[el] = (counts[el] || 0) + 1;
    });
    return Object.keys(counts).reduce(function(a, b) {
      return counts[a] > counts[b] ? a : b
    });
  }

  async function fetchArtwork(keyword) {
    
    const searchUrl = `https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${keyword}`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();
    if (searchData.objectIDs && searchData.objectIDs.length > 0) {
      const randomIndex = Math.floor(Math.random() * searchData.objectIDs.length);
      const objectID = searchData.objectIDs[randomIndex];
      const objectUrl = `https://collectionapi.metmuseum.org/public/collection/v1/objects/${objectID}`;
      const objectRes = await fetch(objectUrl);
      const objectData = await objectRes.json();
      setArtwork(objectData);
    } else {
      setArtwork(null);
    }
  }

  useEffect(
    function () {
      if (currentQuestionIndex === questions.length) {
        const selectedElement = determineElement(answers);
        setElement(selectedElement);
        fetchArtwork(keywords[selectedElement]);
      }
    },
    [currentQuestionIndex]
  );

  return (
    <UserProvider>
      <Header />
      <Routes>
        <Route path="/" element={<UserForm />} />
        <Route
          path="/quiz"
          element={
            currentQuestionIndex < questions.length ? (
              <Question
                question={questions[currentQuestionIndex].question}
                options={questions[currentQuestionIndex].options}
                onAnswer={handleAnswer}
              />
            ) : (
              <Results element={element} artwork={artwork} />
            )
          }
        />
      </Routes>
    </UserProvider>
  );
}