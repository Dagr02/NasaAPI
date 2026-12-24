export type Rover = "curiosity" | "perseverance" | "opportunity" | "spirit"

export interface MarsRoverPhoto {
    id: string;
    title: string;
    date: string;
    imageUrl?: string;
}

export interface MarsRoverResponse {
    photos: MarsRoverPhoto[];
    totalPages: number;
}
