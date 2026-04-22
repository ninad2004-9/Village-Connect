import { useState, useEffect } from 'react'
import axios from 'axios'
import { enrichServicesFromAPI } from '../utils/serviceData'

// Note: enrichServicesFromAPI is also used inside useServiceById below

export function useServices() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchServices = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await axios.get('https://jsonplaceholder.typicode.com/users')
      const enriched = enrichServicesFromAPI(response.data)
      setServices(enriched)
    } catch (err) {
      setError(err.message || 'Failed to load services')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServices()
  }, [])

  return { services, loading, error, refetch: fetchServices }
}

export function useServiceById(id) {
  const [service, setService] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchService = async () => {
      setLoading(true)
      setError(null)
      try {
        const response = await axios.get(`https://jsonplaceholder.typicode.com/users/${id}`)
        // enrichServicesFromAPI already imported at top of file
        const enriched = enrichServicesFromAPI([response.data])
        setService(enriched[0])
      } catch (err) {
        setError(err.message || 'Service not found')
      } finally {
        setLoading(false)
      }
    }
    if (id) fetchService()
  }, [id])

  return { service, loading, error }
}
