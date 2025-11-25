
export interface ICategory {
    id: number;
    name_vi: string;
    name_en: string;
    slug: string;
    order: number;
    creator_id: string | null;
    modifier_id: string | null;
    created_at: Date;
    updated_at: Date;
    parent_id: number | null;
}

export interface ICategoryTree extends ICategory {
    children?: ICategoryTree[];
}
