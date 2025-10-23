// app/page.js
import Navbar from '../components/Navbar';
import CreatePoll from '../components/CreatePoll';

export default function Home() {
  return (
    <>
      <Navbar />
      <CreatePoll />
    </>
  );
}