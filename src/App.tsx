import Pomodoro from "./components/Pomodoro/Pomodoro";
import VideoPlayer from "./components/Player/VideoPlayer";
import Todo from "./components/TodoList/Todo";

export default function App() {
  return (
    <>
      <main className="fixed z-10 h-screen w-screen overflow-hidden">
        <h1 className="text-[2em] font-bold text-white">studylofi</h1>
        <Pomodoro />
        <Todo />
      </main>
      <VideoPlayer />
    </>
  );
}
