import { Document, Types } from 'mongoose';
export declare enum TuitionFeeStatus {
    PENDING = "pending",
    PAID = "paid",
    OVERDUE = "overdue",
    CANCELLED = "cancelled"
}
export type TuitionFeeDocument = TuitionFee & Document;
export declare class TuitionFee {
    studentId: Types.ObjectId;
    classId: Types.ObjectId;
    month: number;
    year: number;
    amount: number;
    status: TuitionFeeStatus;
    dueDate: Date;
    transferCode: string;
    note: string;
}
export declare const TuitionFeeSchema: import("mongoose").Schema<TuitionFee, import("mongoose").Model<TuitionFee, any, any, any, (Document<unknown, any, TuitionFee, any, import("mongoose").DefaultSchemaOptions> & TuitionFee & {
    _id: Types.ObjectId;
} & {
    __v: number;
} & {
    id: string;
}) | (Document<unknown, any, TuitionFee, any, import("mongoose").DefaultSchemaOptions> & TuitionFee & {
    _id: Types.ObjectId;
} & {
    __v: number;
}), any, TuitionFee>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, TuitionFee, Document<unknown, {}, TuitionFee, {
    id: string;
}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & {
    id: string;
}, {
    studentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    classId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    month?: import("mongoose").SchemaDefinitionProperty<number, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    year?: import("mongoose").SchemaDefinitionProperty<number, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<TuitionFeeStatus, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    dueDate?: import("mongoose").SchemaDefinitionProperty<Date, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    transferCode?: import("mongoose").SchemaDefinitionProperty<string, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string, TuitionFee, Document<unknown, {}, TuitionFee, {
        id: string;
    }, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & Omit<TuitionFee & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & {
        id: string;
    }> | undefined;
}, TuitionFee>;
