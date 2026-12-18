export class Device {
    id?: number;
    name = "";
    description = "";
    type = 0;
    state = 0;
    room_id: number | null = null;
    version?: number;
}
export interface Tipo {
    id: number;
    name: string;
    control: "switch" | "range";
    min_value: number;
    max_value: number;
    step_value: number;
    unit: string;
    icon: string;
}
export interface Ambiente {
    id: number;
    name: string;
}
