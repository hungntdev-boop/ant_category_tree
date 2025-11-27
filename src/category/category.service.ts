import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CategoryDto, UpdateCategoryPosition } from './category.dto';
import { ErrorResponse } from 'src/common/response.dto';
import { HttpStatus } from 'src/utils/response.status';
import { CategoryCommonService } from './category.common.service';
import { ICategory, ICategoryTree } from './category.interface';

@Injectable()

export class CategoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly categoryCommonService: CategoryCommonService
  ) { }
  async create(dto: CategoryDto, i18n: any) {
    try {
      if (dto.parent_id) {
        const existParentCategory = await this.categoryCommonService.checkExistCategory(dto.parent_id);
        if (!existParentCategory) {
          throw new ErrorResponse({
            message: i18n.t('category.parent_not_found'),
            status: HttpStatus.NOT_FOUND,
          })
        }
      }
      const category = await this.prisma.categories.create({ data: dto });
      return category;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  // Lấy cả cây
  async getTree(): Promise<ICategoryTree[]> {
    try {
      const categories = await this.prisma.categories.findMany({
        where: { parent_id: null },
        include: {
          children: {
            orderBy: {
              order: 'asc',
            },
          },
        },
        orderBy: {
          order: 'asc',
        },
      });
      const tree = await Promise.all(
        categories.map((cat) => this.categoryCommonService.findChildren(Number(cat.id))),
      );
      return tree;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  // Lấy danh sách con cháu
  async findDescendants(id: number, i18n: any): Promise<ICategoryTree[]> {
    try {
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

      if (!node) {
        throw new ErrorResponse({
          message: i18n.t('category.not_found'),
          status: HttpStatus.NOT_FOUND,
        })
      }

      const children = await Promise.all(
        node.children.map((child) => this.categoryCommonService.findChildren(Number(child.id))),
      );
      return children;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  // Lấy danh sách tổ tiên
  async findAncestors(categoryId: number, i18n: any): Promise<ICategoryTree[]> {
    try {
      const category = await this.prisma.categories.findUnique({
        where: { id: categoryId },
        include: { parent: true },
      });

      if (!category) {
        throw new ErrorResponse({
          message: i18n.t('category.not_found'),
          status: HttpStatus.NOT_FOUND,
        })
      }
      const litsAncestors = await this.categoryCommonService.getListAncestors(category);
      const ancestorTree = await this.categoryCommonService.builTreeFromAncestors(litsAncestors) as Promise<ICategoryTree[]>;
      return ancestorTree;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  //Lấy toàn bộ root của tree
  async findRoots(): Promise<ICategory[]> {
    try {
      const roots = await this.prisma.categories.findMany({
        where: { parent_id: null },
        orderBy: {
          order: 'asc',
        },
      }) as ICategory[];
      return roots;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }
  1
  // Lấy danh mục cha theo categoryId (1 cấp)
  async findParentCategory(categoryId: number, i18n: any): Promise<ICategory> {
    try {
      const category = await this.prisma.categories.findUnique({
        where: { id: categoryId },
        include: {
          parent: true,
        },
      });
      if (!category) {
        throw new ErrorResponse({
          message: i18n.t('category.not_found'),
          status: HttpStatus.NOT_FOUND,
        })
      }
      if (!category.parent_id) {
        throw new ErrorResponse({
          message: i18n.t('category.parent_not_found'),
          status: HttpStatus.NOT_FOUND,
        })
      }
      return category.parent as ICategory;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  // Thêm các danh mục con vào danh mục cha
  async addChildrenToParent(parentId: number, dto: string[], i18n: any): Promise<any> {
    try {
      const existParent = await this.categoryCommonService.checkExistCategory(parentId);

      if (!existParent) {
        throw new ErrorResponse({
          message: i18n.t('category.parent_not_found'),
          status: HttpStatus.NOT_FOUND,
        })
      }
      const updatePromises = dto.map((childId) =>
        this.prisma.categories.update({
          where: { id: Number(childId) },
          data: { parent_id: Number(parentId) },
        }),
      );
      const results = await Promise.all(updatePromises);
      if (!results) {
        throw new ErrorResponse({
          message: i18n.t('category.update_children_failed'),
          status: HttpStatus.BAD_REQUEST,
        });
      }
      return [];
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  // Thay đổi thông tin của 1 category (bao gồm cả thay đổi vị trí node)
  async patchCategoryById(id: number, dto: CategoryDto, i18n: any): Promise<any> {
    try {
      const existCategory = await this.categoryCommonService.checkExistCategory(id);
      if (!existCategory) {
        throw new ErrorResponse({
          message: i18n.t('category.children_not_found'),
          status: HttpStatus.NOT_FOUND,
        });
      }
      const updateData: any = { ...dto };
      if (dto.parent_id !== undefined && dto.parent_id !== null) {
        const existParentCategory = await this.categoryCommonService.checkExistCategory(Number(dto.parent_id));
        if (!existParentCategory) {
          throw new ErrorResponse({
            message: i18n.t('category.parent_not_found'),
            status: HttpStatus.NOT_FOUND,
          });
        }
      }
      const category = await this.prisma.categories.update({
        where: { id: id },
        data: updateData,
      });
      return category;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  // Xóa danh mục và các danh mục con của nó
  async deleteCategory(id: number, i18n: any): Promise<any> {
    try {
      const existCategory = await this.prisma.categories.findUnique({
        where: { id: id },
        include: { children: true },
      });

      if (!existCategory) {
        throw new ErrorResponse({
          message: i18n.t('category.not_found'),
          status: HttpStatus.NOT_FOUND,
        });
      }

      for (const child of existCategory.children) {
        await this.deleteCategory(Number(child.id), i18n);
      }
      await this.prisma.categories.delete({ where: { id } });
      return true;
    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  async patchOrder(dto: number[], i18n: any): Promise<any> {
    try {
      const checkResults = await Promise.all(
        dto.map(id => this.categoryCommonService.checkExistCategory(id))
      );

      const invalidIndex = checkResults.findIndex(r => r === false);
      if (invalidIndex !== -1) {
        throw new ErrorResponse({
          message: i18n.t('category.not_found') + ` id: ${dto[invalidIndex]}`,
          status: HttpStatus.NOT_FOUND,
        });
      }

      await Promise.all(
        dto.map((id, index) =>
          this.prisma.categories.update({
            where: { id },
            data: { order: index },
          })
        )
      );

      return true;

    } catch (error) {
      throw new ErrorResponse(error);
    }
  }

  async updateCategoriesPosition(dto: UpdateCategoryPosition[], i18n: any): Promise<any> {
    try {
      const updatePromises = dto.map(async (item) => {
        const { id, parent_id, order } = item;

        const exists = await this.categoryCommonService.checkExistCategory(id);
        if (!exists) {
          throw new ErrorResponse({
            message: `${i18n.t('category.not_found')}: ${id}`,
            status: HttpStatus.NOT_FOUND,
          });
        }

        if (typeof parent_id === 'number') {
          const parentExists = await this.categoryCommonService.checkExistCategory(parent_id);
          if (!parentExists) {
            throw new ErrorResponse({
              message: `${i18n.t('category.parent_not_found')}: ${parent_id}`,
              status: HttpStatus.NOT_FOUND,
            });
          }

          if (parent_id === id) {
            throw new ErrorResponse({
              message: i18n.t('category.parent_cannot_be_itself'),
              status: HttpStatus.BAD_REQUEST,
            });
          }
        }

        return this.prisma.categories.update({
          where: { id },
          data: {
            parent_id: parent_id ?? null,
            order: order
          },
        });
      });
      const results = await Promise.all(updatePromises);
      return results;

    } catch (error) {
      throw new ErrorResponse(error);
    }
  }
}

