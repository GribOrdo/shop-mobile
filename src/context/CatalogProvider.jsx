import { useEffect, useRef, useState } from 'react'
import { Alert } from 'react-native'
import * as api from '../api.js'
import { CatalogContext } from './CatalogContext.js'

export default function CatalogProvider({ children }) {
    const [products, setProducts] = useState([])
    const [status, setStatus] = useState('loading')
    const [error, setError] = useState(null)
    const [attempt, setAttempt] = useState(0)
    const [refreshing, setRefreshing] = useState(false)

    const generation = useRef({ value: 0 })

    useEffect(() => {
        const tracker = generation.current
        const id = ++tracker.value

        api.fetchProducts()
            .then(data => {
                if (id !== tracker.value) return

                setProducts(data)
                setError(null)
                setStatus('ready')
            })
            .catch(err => {
                if (id !== tracker.value) return

                setError(err.message)
                setStatus('error')
            })

        return () => {
            tracker.value++
        }
    }, [attempt])

    function retry() {
        generation.current.value++

        setRefreshing(false)
        setStatus('loading')
        setAttempt(n => n + 1)
    }

    async function refresh() {
        const tracker = generation.current
        const id = ++tracker.value

        setRefreshing(true)

        try {
            const data = await api.fetchProducts()

            if (id !== tracker.value) return

            setProducts(data)
            setError(null)
            setStatus('ready')
        } catch (err) {
            if (id === tracker.value) {
                Alert.alert(
                    'Не удалось обновить каталог',
                    err.message
                )
            }
        } finally {
            if (id === tracker.value) {
                setRefreshing(false)
            }
        }
    }

    return (
        <CatalogContext.Provider
            value={{
                products,
                status,
                error,
                refreshing,
                retry,
                refresh,
            }}
        >
            {children}
        </CatalogContext.Provider>
    )
}