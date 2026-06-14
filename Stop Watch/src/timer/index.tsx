import { useEffect, useRef, useState } from 'react'

function Timer() {
    const intervalRef = useRef<number | null>(null);
    const [time, setTime] = useState(0);
    const timeRef = useRef(0);
    const [laps, setLaps] = useState<number[]>([]);
    const needToResumeRef = useRef(false);

    useEffect(() => {
        window.addEventListener("blur", HandleBlur);
        window.addEventListener("focus", HandleFocus);

        return () => {
            window.removeEventListener("blur", HandleBlur);
            window.removeEventListener("focus", HandleFocus);
        };
    }, [time]);

    function HandleBlur() {
        if (intervalRef.current) {
            needToResumeRef.current = !!intervalRef.current;
            clearInterval(intervalRef.current);
        }
    }
    function HandleFocus() {
        if (needToResumeRef.current) {
            HandleStart();
            needToResumeRef.current = false;
        }
    }

    function HandleStart() {
            timeRef.current = Date.now() - time;
        intervalRef.current = setInterval(()=> {
            setTime(Date.now() - timeRef.current);
        }, 10);
    }
    function HandlePause() {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }
    function HandleReset() {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }
        setTime(0);
    }
    function formatTime(t: number = time) {
        const ms = Math.floor((t % 1000)/10);
        const s = Math.floor((t / 1000) % 60);
        const m = Math.floor((t / (1000 * 60)) % 60);
        const h = Math.floor((t / (1000 * 60 * 60)) % 24);
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;

    }

    function HandleLap() {
        setLaps([...laps, time]);
    }

  return (
    <section>
        <div>
            {formatTime()}
        </div>

        <button onClick={HandleStart}>Start</button>
        <button onClick={HandleReset}>Reset</button>
        <button onClick={HandlePause}>Pause</button>
        <button onClick={HandleLap}>Lap</button>

        <ul>
            {laps.map((lap, index) => (
                <li key={index}><span>Lap {index + 1}. </span>{formatTime(lap )}</li>
            ))}
        </ul>
    </section>
  )
}

export default Timer