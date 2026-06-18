import { useRef, useState } from 'react'
import React from 'react'
import styles from './Timer.module.css'

const KeysOfTime = {
    Hours: "hh",
    Minutes: "mm",
    Seconds: "ss",
} as const

type TimeKey = typeof KeysOfTime[keyof typeof KeysOfTime]

const Config: Record<TimeKey, { value: number; factor: number; placeholder: string }> = {
    [KeysOfTime.Hours]: { value: 0, factor: 60 * 60 * 1000, placeholder: "HH" },
    [KeysOfTime.Minutes]: { value: 0, factor: 60 * 1000, placeholder: "MM" },
    [KeysOfTime.Seconds]: { value: 0, factor: 1000, placeholder: "SS" },
}

const OrderOfTime: TimeKey[] = [KeysOfTime.Hours, KeysOfTime.Minutes, KeysOfTime.Seconds]

function Timer() {
    const [time, setTime] = useState(0)
    const [config, setConfig] = useState(structuredClone(Config))
    const [isFinished, setIsFinished] = useState(false)
    const intervalRef = useRef<number | null>(null)
    const refTime = useRef(0)

    const HandleStart = () => {
        if (intervalRef.current) return

        if (refTime.current === 0) {
            const value = Object.values(config).reduce((acc, curr) => {
                if (isNaN(curr.value) || curr.value < 0) return acc
                return acc + curr.value * curr.factor
            }, 0)
            if (value === 0) return
            refTime.current = value
            setTime(value)
        }

        setIsFinished(false)

        intervalRef.current = window.setInterval(() => {
            refTime.current -= 10
            setTime(refTime.current)
            if (refTime.current <= 0) {
                clearInterval(intervalRef.current!)
                intervalRef.current = null
                setTime(0)
                refTime.current = 0
                setIsFinished(true)
            }
        }, 10)
    }

    const HandlePause = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
        }
    }

    const HandleReset = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current)
            intervalRef.current = null
        }
        setTime(0)
        refTime.current = 0
        setIsFinished(false)
    }

    const formatTime = (t: number) => {
        const h = Math.floor(t / (60 * 60 * 1000))
        const m = Math.floor((t % (60 * 60 * 1000)) / (60 * 1000))
        const s = Math.floor((t % (60 * 1000)) / 1000)
        const ms = Math.floor((t % 1000) / 10)
        return [h, m, s, ms].map(n => String(n).padStart(2, '0')).join(':')
    }

    return (
        <div className={styles.root}>
            <div className={styles.card}>
                <p className={styles.setLabel}>Set duration</p>

                <div className={styles.inputs}>
                    {OrderOfTime.map((key, i) => (
                        <React.Fragment key={key}>
                            <div className={styles.inputGroup}>
                                <label htmlFor={key}>{config[key].placeholder}</label>
                                <input
                                    type="number"
                                    id={key}
                                    min={0}
                                    max={key === KeysOfTime.Hours ? 99 : 59}
                                    value={config[key].value}
                                    onChange={(e) => {
                                        setConfig(prev => ({
                                            ...prev,
                                            [key]: {
                                                ...prev[key],
                                                value: parseInt(e.target.value) || 0
                                            }
                                        }))
                                    }}
                                />
                            </div>
                            {i < OrderOfTime.length - 1 && (
                                <span className={styles.colon}>:</span>
                            )}
                        </React.Fragment>
                    ))}
                </div>

                <span className={`${styles.display}${isFinished ? ' ' + styles.done : ''}`}>
                    {formatTime(time)}
                </span>

                <div className={styles.actions}>
                    <button className={`${styles.btn} ${styles.btnStart}`} onClick={HandleStart}>Start</button>
                    <button className={`${styles.btn} ${styles.btnStop}`} onClick={HandlePause}>Stop</button>
                    <button className={`${styles.btn} ${styles.btnReset}`} onClick={HandleReset}>Reset</button>
                </div>
            </div>
        </div>
    )
}

export default Timer