import React, { useState } from "react";
import "./learning.css";
import modules from "../curriculum.json";
import { getLesson } from "../content/lessons";
import Diagram from "./Diagram";
import CodeLab from "./CodeLab";
import { T } from "./Lang";
export default function PracticeLab({ lang }) {
  const [m, setM] = useState(3),
    [t, setT] = useState(5);
  let lesson = getLesson(modules[m], t);
  return (
    <section className="practice-hub">
      <div className="path-heading">
        <div>
          <h2>
            <T>Interactive learning lab · শেখার পরীক্ষাগার</T>
          </h2>
          <p>
            <T>
              Pick a lesson, press Play, and read the code. · একটি পাঠ বাছুন,
              Play চাপুন, code পড়ুন।
            </T>
          </p>
        </div>
      </div>
      <div className="lab-selectors">
        <label>
          <T>Module · মডিউল</T>
          <select
            value={m}
            onChange={(e) => {
              setM(+e.target.value);
              setT(0);
            }}
          >
            {modules.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
        </label>
        <label>
          <T>Lesson · পাঠ</T>
          <select value={t} onChange={(e) => setT(+e.target.value)}>
            {modules[m].topics.map((x, i) => (
              <option value={i} key={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Diagram key={lesson.id} lesson={lesson} lang={lang} />
      <CodeLab key={"code" + lesson.id} lesson={lesson} lang={lang} />
    </section>
  );
}
