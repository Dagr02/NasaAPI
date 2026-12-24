import type { MarsRoverPhoto, MarsRoverResponse, Rover } from "@/types/MarsRover";
import { NumberInput, Pagination, Select, SelectItem, Spinner } from "@heroui/react";
import axios from "axios";
import { useEffect, useState } from "react"
import ErrorMessage from "./ErrorMessage";

const ROVERS: { key: Rover, label: string }[] = [
    { key: "curiosity", label: "Curiosity" },
    { key: "perseverance", label: "Perseverance" },
    { key: "opportunity", label: "Opportunity" },
    { key: "spirit", label: "Spirit" }
]

const MarsRoverViewer: React.FC = () => {
    const [rover, setRover] = useState<Rover>("curiosity")
    const [year, setYear] = useState<number>()
    const [page, setPage] = useState(1)

    const [photos, setPhotos] = useState<MarsRoverPhoto[]>([])
    const [totalPages, setTotalPages] = useState(0)
    const [loading, setLoading] = useState(true)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        // Set when the filters change before the answer arrives, so an old answer can't replace a newer one
        let outdated = false

        const fetchPhotos = async () => {
            setLoading(true)
            setFailed(false)
            try {
                const res = await axios.get<MarsRoverResponse>(`${import.meta.env.VITE_BACK_END_API_URL}/MRP`, {
                    params: { rover, year, page }
                })
                if (outdated) return
                setPhotos(res.data.photos)
                setTotalPages(res.data.totalPages)
            } catch (err) {
                if (outdated) return
                console.error("Error fetching Mars photos:", err)
                setFailed(true)
            }
            setLoading(false)
        }
        fetchPhotos()

        return () => { outdated = true }
    }, [rover, year, page])

    const handleRoverChange = (value: string) => {
        if (!value) return
        setRover(value as Rover)
        setPage(1)
    }

    const handleYearChange = (value: number) => {
        // An empty number box gives NaN, which means "any year"
        setYear(Number.isNaN(value) ? undefined : value)
        setPage(1)
    }

    const renderPhotos = () => {
        if (loading) {
            return (
                <div className="flex items-center justify-center min-h-[60vh] w-full col-span-full">
                    <Spinner color="secondary" size="lg" />
                </div>
            )
        }
        if (failed) {
            return <ErrorMessage message="Couldn't load the Mars photos. Please try again later." />
        }
        if (photos.length === 0) {
            return <p className="col-span-full text-center p-8">No photos found. Try another rover or year.</p>
        }
        return photos.map((photo) => (
            <div key={photo.id} className="relative overflow-hidden rounded-lg">
                <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-64 object-cover transition-transform duration-300 hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white">
                    <div className="text-sm font-bold">{photo.title}</div>
                    <div className="text-xs">{photo.date}</div>
                </div>
            </div>
        ))
    }

    return (
        <div data-testid="mars-rover-viewer-container" className="container">
            <div className="flex flex-col gap-5 md:flex-row md:items-center mt-10">
                <Select
                    size="lg"
                    label="Rover"
                    selectedKeys={[rover]}
                    onChange={(e) => handleRoverChange(e.target.value)}
                >
                    {ROVERS.map(({ key, label }) => (
                        <SelectItem key={key}>{label}</SelectItem>
                    ))}
                </Select>
                <NumberInput
                    size="lg"
                    label="Year (optional)"
                    minValue={2003}
                    maxValue={new Date().getFullYear()}
                    formatOptions={{ useGrouping: false }}
                    value={year ?? NaN}
                    onValueChange={handleYearChange}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-5">
                {renderPhotos()}
            </div>

            {!failed && totalPages > 1 &&
                <Pagination
                    total={totalPages}
                    page={page}
                    onChange={setPage}
                    className="flex flex-row items-center justify-center mt-6"
                />
            }
        </div>
    )
}

export default MarsRoverViewer
