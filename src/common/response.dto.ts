import { HttpException } from '@nestjs/common';
import { HttpStatus } from '@nestjs/common';
class Pagination {
    page: number;
    pageSize: number;
    totalPage: number;
    totalItem: number;

    constructor(page: number, pageSize: number, totalPage: number, totalItem: number) {
        this.page = page;
        this.pageSize = pageSize;
        this.totalPage = totalPage;
        this.totalItem = totalItem;
    }
}

export class SuccessResponse<T> {
    status: HttpStatus;
    message: string;
    data?: T | T[];
    pagination?: Pagination;

    constructor(options: {
        status: HttpStatus;
        message: string;
        data?: T | T[];
        pagination?: Pagination;
    }) {
        this.status = options.status;
        this.message = options.message;
        this.data = options.data;
        this.pagination = options.pagination;
    }
}

export class ErrorResponse<T = any> extends HttpException {
    constructor(options: {
        message: string;
        status: HttpStatus;
        error?: T;
    }) {
        super(
            {
                success: false,
                message: options.message,
                status: options.status,
                error: options.error,
            },
            options.status
        );
    }
}
