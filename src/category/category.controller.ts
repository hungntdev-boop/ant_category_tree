import { Controller, Post, Body, Param, Query, Get, Patch, Delete, UsePipes, ValidationPipe } from '@nestjs/common';
import { CategoryService } from './category.service';
import { SuccessResponse } from 'src/common/response.dto';
import { CategoryDto, UpdateCategoryPosition } from './category.dto';
import { I18n, I18nContext } from 'nestjs-i18n';
import { HttpStatus } from 'src/utils/response.status';

import {
    ApiTags,
    ApiOperation,
    ApiParam,
    ApiBody,
} from '@nestjs/swagger';

@Controller('category')
export class CategoryController {
    constructor(private readonly categoryService: CategoryService) { }

    @Post()
    @ApiTags('Tạo danh mục')
    @ApiOperation({ summary: 'Create new category' })
    @ApiBody({ type: CategoryDto })
    async create(
        @Body() dto: CategoryDto,
        @I18n() i18n: I18nContext,
    ): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.create(dto, i18n);
        return new SuccessResponse({
            status: HttpStatus.CREATED,
            message: i18n.t('category.create_success'),
            data
        });
    }

    // Lấy toàn bộ cây
    @Get('tree')
    @ApiTags('Lấy toàn bộ cây danh mục')
    @ApiOperation({ summary: 'Get full category tree' })
    async getTree(@I18n() i18n: I18nContext): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.getTree();
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.get_success.tree'),
            data
        });
    }

    // Lấy toàn bộ descendants (con, cháu, chắt…) của một node
    @Get('descendants/:parentId')
    @ApiTags('Lấy toàn bộ descendants (con, cháu, chắt…) của một node')
    @ApiOperation({ summary: 'Get all descendants' })
    @ApiParam({ name: 'parentId', type: Number })
    async findDescendants(
        @Param('parentId') parentId: number,
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.findDescendants(Number(parentId), i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.get_success.descendant'),
            data
        });
    }

    // Lấy ancestors (cha, ông, cụ…) theo categoryId
    @Get('ancestors/:categoryId')
    @ApiTags('Lấy ancestors (cha, ông, cụ…) của một node')
    @ApiOperation({ summary: 'Get all ancestors (parent, grand-parent...)' })
    @ApiParam({ name: 'categoryId', type: Number })
    async findAncestors(
        @Param('categoryId') categoryId: string,
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.findAncestors(Number(categoryId), i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.get_success.ancestor'),
            data
        });
    }

    // Lấy root nodes
    @Get('root')
    @ApiTags('Lấy các root node của tree')
    @ApiOperation({ summary: 'Get all root categories' })
    async findRoots(@I18n() i18n: I18nContext): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.findRoots();
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.get_success.root'),
            data
        });
    }

    // Lấy danh mục cha theo categoryId (1 cấp)
    @Get('parent/:categoryId')
    @ApiTags('Lấy danh mục cha theo categoryId (1 cấp)')
    @ApiOperation({ summary: 'Get direct parent of a category' })
    @ApiParam({ name: 'categoryId', type: Number })
    async findParentCategory(
        @Param('categoryId') categoryId: number,
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.findParentCategory(Number(categoryId), i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.get_success.parent'),
            data
        });
    }

    // Thêm các children theo cateogryId(1 cấp)
    @Post('children/:parentId')
    @ApiTags('Thêm các children theo cateogryId(1 cấp)')
    @ApiOperation({ summary: 'Add child categories under a parent (1 level)' })
    @ApiParam({ name: 'parentId', type: Number })
    @ApiBody({ schema: { type: 'array', items: { type: 'string' } } })
    async addChildrenToParent(
        @Param('parentId') parentId: number,
        @Body() dto: string[],
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<CategoryDto[]>> {
        const data = await this.categoryService.addChildrenToParent(Number(parentId), dto, i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.post_success.add_children'),
            data
        });
    }

    // Chỉnh sửa thong tin category theo categoryId (bao gồm cả đổi vị trí của node - update parent_id)
    @Patch('category/:categoryId')
    @ApiTags('Chỉnh sửa thong tin category theo categoryId (bao gồm cả đổi vị trí của node - update parent_id)')
    @ApiOperation({ summary: 'Update category info (including parent_id)' })
    @ApiParam({ name: 'categoryId', type: Number })
    @ApiBody({ type: CategoryDto })
    async patchCategoryById(
        @Param('categoryId') id: string,
        @Body() dto: CategoryDto,
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<CategoryDto>> {
        const data = await this.categoryService.patchCategoryById(Number(id), dto, i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.patch_success.patch_category'),
            data
        });
    }

    // Xóa node và các node con của nó theo categoryId
    @Delete(':categoryId')
    @ApiTags('Xóa node và các node con của nó')
    @ApiOperation({ summary: 'Delete category and all its descendants' })
    @ApiParam({ name: 'categoryId', type: Number })
    async deleteCategory(
        @Param('categoryId') id: string,
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<any>> {
        await this.categoryService.deleteCategory(Number(id), i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.delete_success'),
        });
    }

    // Chỉnh sửa order-thứ tự của các node cùng cấp
    @Patch('order123')
    @ApiTags('Chỉnh sửa order-thứ tự của các node cùng cấp')
    @ApiOperation({ summary: 'Update ordering for nodes at same level' })
    @ApiBody({
        schema: {
            type: 'array',
            items: { type: 'number' }
        }
    })

    async patchOrder(
        @Body() dto: number[],
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<any>> {
        await this.categoryService.patchOrder(dto, i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.patch_success.order'),
        });
    }

    @Patch('update-categories-position')
    @ApiTags('Chỉnh sửa nhiều vị trí order cùng lúc')
    @ApiOperation({ summary: 'Update categories position' })
    @ApiBody({
        isArray: true,
        type: UpdateCategoryPosition,
        description: 'List of category positions to update',
        examples: {
            sample: {
                summary: 'Example payload',
                value: [
                    { id: 1, parent_id: null, order: 1 },
                    { id: 2, parent_id: 1, order: 2 },
                    { id: 3, parent_id: 1, order: 3 }
                ]
            }
        }
    })
    async updateCategoriesPosition(
        @Body() dto: UpdateCategoryPosition[],
        @I18n() i18n: I18nContext
    ): Promise<SuccessResponse<any>> {
        await this.categoryService.updateCategoriesPosition(dto, i18n);
        return new SuccessResponse({
            status: HttpStatus.OK,
            message: i18n.t('category.patch_success.tree'),
        })
    }
}
