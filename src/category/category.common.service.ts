import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoryDto } from './category.dto';
import { ErrorResponse } from 'src/common/response.dto';

@Injectable()
export class CategoryCommonService {
    constructor(private readonly prisma: PrismaService) { }

    async checkExistCategory(id: number): Promise<boolean> {
        if (id === undefined || id === null || isNaN(id)) {
            return false;
        }
        const existCategory = await this.prisma.categories.findUnique({
            where: { id },
            select: { id: true },
        });
        return !!existCategory;
    }

    async findChildren(id: number): Promise<any> {
        const node = await this.prisma.categories.findUnique({
            where: { id },
            include: {
                children: {
                    orderBy: {
                        order: 'asc',
                    },
                },
            },
        });

        if (!node) return null;

        return {
            ...node,
            children: await Promise.all(
                node.children.map((child) => this.findChildren(Number(child.id))),
            ),
        };
    }

    async getListAncestors(category: any): Promise<any[]> {
        const ancestors: CategoryDto[] = [];
        let currentCategory = category;

        while (currentCategory.parent_id) {
            const parent = await this.prisma.categories.findUnique({
                where: { id: currentCategory.parent_id },
            });

            if (!parent) break;
            ancestors.push(parent);
            currentCategory = parent;
        }

        return ancestors.reverse();
    }

    async builTreeFromAncestors(ancestors: any[]): Promise<any> {
        if (ancestors.length === 0) return null;

        let tree = null;

        for (let i = ancestors.length - 1; i >= 0; i--) {
            const node = {
                ...ancestors[i],
                children: tree ? [tree] : [],
            };
            tree = node;
        }
        return tree;
    }
}