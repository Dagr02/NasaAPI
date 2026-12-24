import type { NeoFeedResponse, NeoFiltersType, NeoObject } from "@/types/NeoWs"
import { useEffect, useState } from "react"
import NeoFilters from "./NeoFilters"
import CloseApproachTimeline from "./CloseApproachTimeline"
import { Spinner } from "@heroui/react"
import axios from "axios"
import RiskCard from "./RiskCard"
import ErrorMessage from "./ErrorMessage"

// The most that NASA returns in one request
const MAX_RANGE_DAYS = 7

const NearEarthObjectViewer: React.FC = () => {
    const [neoData, setNeoData] = useState<NeoFeedResponse | null>(null)
    const [loading, setLoading] = useState(false)
    const [filters, setFilters] = useState<NeoFiltersType>({
        start_date: undefined,
        end_date: undefined,
        minDiameter: 0,
        maxDiameter: 1000,
        hazardousOnly: false
    })

    const [error, setError] = useState<string | null>(null)

    const { start_date, end_date } = filters

    useEffect(() => {
        if (start_date && end_date) {
            const days = end_date.compare(start_date)
            if (days < 0 || days > MAX_RANGE_DAYS) {
                setError(`Choose an end date within ${MAX_RANGE_DAYS} days after the start date.`)
                setLoading(false)
                return
            }
        }

        // Set when the dates change before the answer arrives, so an old answer can't replace a newer one
        let outdated = false

        const fetchNeo = async () => {
            setLoading(true)
            setError(null)
            try {
                const res = await axios.get<NeoFeedResponse>(`${import.meta.env.VITE_BACK_END_API_URL}/NeoWs`, {
                    params: {
                        start_date: start_date?.toString(),
                        end_date: end_date?.toString()
                    }
                })
                if (outdated) return
                setNeoData(res.data)
            } catch (err) {
                if (outdated) return
                console.error('Error fetching NEO data:', err)
                setNeoData(null)
                setError("Couldn't load near earth objects. Please try again later.")
            }
            setLoading(false)
        }
        fetchNeo()

        return () => { outdated = true }
    }, [start_date, end_date])

    const getFilteredNeoObjects = (objects: NeoObject[]) => {
        return objects.filter(neo => {
            const diameter = neo.estimated_diameter.kilometers.estimated_diameter_min
            const isHazardous = neo.is_potentially_hazardous_asteroid

            return (
                diameter >= (filters.minDiameter ?? 0) &&
                diameter <= (filters.maxDiameter ?? Infinity) &&
                (!filters.hazardousOnly || isHazardous)
            )
        })
    }

    const allNeoObjects = neoData
        ? Object.values(neoData.near_earth_objects)
            .flat()
            .map(neo => ({
                ...neo,
                closeApproachDate: neo.close_approach_data[0]?.close_approach_date ?? "",
                missDistanceKm: parseFloat(neo?.close_approach_data[0]?.miss_distance.kilometers ?? "Infinity")
            }))
            .sort((a, b) => 
                a.missDistanceKm - b.missDistanceKm
            )
        : []

    const filteredNeoObjects = getFilteredNeoObjects(allNeoObjects)

    return (
        <div data-testid="near-earth-object-viewer" className="container">
            <h1 className="text-4xl md:text-5xl font-bold mb-5 text-center">Near Earth Objects</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="hidden lg:block lg:col-span-1 lg:sticky lg:top-1/3 self-start h-fit z-10">
                    <NeoFilters filters={filters} setFilters={setFilters} />
                </div>


                <div className="lg:col-span-3">
                    <div className="block lg:hidden my-6">
                        <NeoFilters filters={filters} setFilters={setFilters} />
                    </div>

                    {error && <ErrorMessage message={error} />}

                    {loading && (
                        <div className="flex justify-center items-center py-10">
                            <Spinner color="secondary" />
                        </div>
                    )}

                    {neoData && (
                        <>
                            <CloseApproachTimeline neoObjects={neoData.near_earth_objects} />

                            <div>
                                <h2 className="text-3xl md:text-4xl mb-6 mt-10 text-center">Closest Approaches</h2>
                                {filteredNeoObjects.length > 0 ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                        {filteredNeoObjects.map((neo, index) => (
                                            <div key={index} className="w-full">
                                                <RiskCard neo={neo} />
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-center text-gray-500">No objects match your filters.</p>
                                )}
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    )
}

export default NearEarthObjectViewer
