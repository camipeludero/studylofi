import Pomodoro from "./components/Pomodoro/Pomodoro";
import VideoPlayer from "./components/Player/VideoPlayer";
import Todo from "./components/TodoList/Todo";
import "./App.css";

export default function App() {
  return (
    <>
      <main id="overlay">
        <h1>studylofi</h1>
        <Pomodoro />
        <Todo />
      </main>
      <VideoPlayer />
    </>
  );
}
