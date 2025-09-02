import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { getS3UrlByKey } from 'src/modules/s3/s3.services';
import { isNullOrUndefined } from 'src/utils/helpers';
import {
  Organization_Create_Dto,
  Organization_GetOrganizationsByUserId_Dto,
  Organization_SearchOrganization_Dto,
  Organization_UpdateAnOrganizationDetails_Dto,
} from './organization.dto';
import { Organization_Entity } from './organization.entity';
import { OrganizationModel } from './organization.model';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectModel(OrganizationModel.name) private readonly Organization: Model<OrganizationModel>,
  ) {}

  async create(
    userId: string,
    domain: string,
    organization_Create_Dto: Organization_Create_Dto,
  ): Promise<Organization_Entity> {
    const {
      name,
      type,
      imgUrl = getS3UrlByKey('organization/organization_default_logo.png'),
      organizationAdmins = [],
    } = organization_Create_Dto;

    const organization: OrganizationModel = await this.Organization.create({
      _id: new Types.ObjectId(),
      name,
      domain,
      imgUrl,
      createdBy: userId,
      ...(!isNullOrUndefined(type) && { type: type }),
      organizationAdmins: [userId, ...organizationAdmins],
    });
    return this.transformOrganizationData(organization);
  }

  async update(
    organizationId: string,
    organization_Update_Dto: Organization_UpdateAnOrganizationDetails_Dto,
  ): Promise<Organization_Entity> {
    const { name, imgUrl, stripe, currentSubscriptionId, subscriptionDate } =
      organization_Update_Dto;
    const organization: OrganizationModel = await this.Organization.findByIdAndUpdate(
      organizationId,
      {
        ...(!isNullOrUndefined(name) && { name: name }),
        ...(!isNullOrUndefined(imgUrl) && { imgUrl: imgUrl }),
        ...(!isNullOrUndefined(stripe) && { stripe: stripe }),
        ...(!isNullOrUndefined(currentSubscriptionId) && {
          currentSubscriptionId: currentSubscriptionId,
        }),
        ...(!isNullOrUndefined(subscriptionDate) && { subscriptionDate: subscriptionDate }),
      },
      { new: true },
    );

    if (!organization) {
      throw new Error(
        `Organization Service: Error while updating Organization with ID: ${organizationId}`,
      );
    }

    return this.transformOrganizationData(organization);
  }

  async findById(organizationId: string) {
    const organization: OrganizationModel = await this.Organization.findById(organizationId);
    if (!organization) {
      throw new Error(
        `No organization found with Id ${organizationId}. Please create an organization first.`,
      );
    }
    return this.transformOrganizationData(organization);
  }

  async getAllSubscribedUsers() {
    return await this.Organization.find({
      currentSubscriptionId: { $exists: true },
    });
  }

  async listAllOrganizations(searchParams: Organization_SearchOrganization_Dto) {
    console.time('listAllOrganizations');

    try {
      const {
        searchString,
        // page,
        // pageSize
      } = searchParams;
      let query: any = {};

      if (searchString && searchString.trim()) {
        query = {
          name: {
            $regex: new RegExp(searchString.trim(), 'i'),
          },
        };
      }

      const organizations = await this.Organization.find(query)
        .select(
          '_id name domain imgUrl createdBy type stripe currentSubscriptionId subscriptionDate organizationAdmins',
        )
        .lean()
        .exec();

      const transformedOrganizations = organizations.map((org) =>
        this.transformOrganizationListData(org),
      );

      console.timeEnd('listAllOrganizations');
      return transformedOrganizations;
    } catch (error) {
      console.error('Error in listAllOrganizations:', error);
      console.timeEnd('listAllOrganizations');

      console.time('Fallback query');
      const fallbackOrganizations = await this.Organization.find({})
        .select(
          '_id name domain imgUrl createdBy type stripe currentSubscriptionId subscriptionDate organizationAdmins',
        )
        .lean()
        .limit(500)
        .exec();

      const fallbackResult = fallbackOrganizations.map((org) =>
        this.transformOrganizationListData(org),
      );

      console.timeEnd('Fallback query');
      return fallbackResult;
    }
  }

  async getByCustomerStripeId(stripeId: string) {
    const organization: OrganizationModel = await this.Organization.findOne({ stripe: stripeId });

    if (!organization) {
      throw new Error(`No organization found with stripeId ${stripeId}.`);
    }
    return this.transformOrganizationData(organization);
  }

  async listUserCreatedOrganizations(
    organization_GetOrganizationsByUserId_Dto: Organization_GetOrganizationsByUserId_Dto,
  ): Promise<Organization_Entity[]> {
    const { userId } = organization_GetOrganizationsByUserId_Dto;
    const organizations: OrganizationModel[] = await this.Organization.find({
      createdBy: userId,
    });
    return organizations.map((organization) => this.transformOrganizationData(organization));
  }

  async validateAdminRole(userId: string, organizationId: string): Promise<boolean> {
    const isAdminUser = await this.Organization.findOne({
      _id: organizationId,
      organizationAdmins: userId,
    });
    return !!isAdminUser;
  }

  async listOrganizationsByDomain(domain: string): Promise<Organization_Entity[] | null> {
    const organizations: OrganizationModel[] = await this.Organization.find({
      domain: domain,
    });
    if (organizations.length > 0) {
      return organizations.map((organization) => this.transformOrganizationData(organization));
    }
    return null;
  }

  async getPaidOrganizations(customers: string[]) {
    const orgs = await this.Organization.find({
      stripe: { $in: customers },
    });
    const notPresent = customers.filter((customer) => {
      return !orgs.some((org) => org.stripe === customer);
    });
    console.log('notPresent', notPresent); // TODO: remove this log statement after testing is done
    return orgs;
  }

  async getOrganizationsCount(startDate?: number, endDate?: number) {
    try {
      let query: Record<string, any> = {};

      if (startDate != null && endDate != null) {
        const startDateObj = new Date(Number(startDate));
        const endDateObj = new Date(Number(endDate));

        query.createdAt = {
          $gte: startDateObj,
          $lte: endDateObj,
        };
      }

      const countPromise =
        startDate != null && endDate != null
          ? this.Organization.countDocuments(query).hint({ createdAt: 1 }) // Use createdAt index
          : this.Organization.estimatedDocumentCount(); // Much faster for total count

      const orgs = await countPromise;

      return orgs;
    } catch (error) {
      console.error('Error in getOrganizationsCount:', error);

      let fallbackQuery: Record<string, any> = {};
      if (startDate != null && endDate != null) {
        fallbackQuery.createdAt = {
          $gte: new Date(Number(startDate)),
          $lte: new Date(Number(endDate)),
        };
      }

      const fallbackResult = await this.Organization.countDocuments(fallbackQuery);

      return fallbackResult;
    }
  }

  async listAllOrganizationslist(searchParams: Organization_SearchOrganization_Dto) {
    console.time('listAllOrganizations');

    try {
      const {
        searchString,
        // page,
        // pageSize
      } = searchParams;
      let query: any = {};

      if (searchString && searchString.trim()) {
        query = {
          name: {
            $regex: new RegExp(searchString.trim(), 'i'),
          },
        };
      }

      const organizations = await this.Organization.find(query).select('_id name ').lean().exec();

      const transformedOrganizations = organizations.map((org) =>
        this.transformOrganizationListData(org),
      );

      console.timeEnd('listAllOrganizations');
      return transformedOrganizations;
    } catch (error) {
      console.error('Error in listAllOrganizations:', error);
      console.timeEnd('listAllOrganizations');

      console.time('Fallback query');
      const fallbackOrganizations = await this.Organization.find({})
        .select(
          '_id name domain imgUrl createdBy type stripe currentSubscriptionId subscriptionDate organizationAdmins',
        )
        .lean()
        .limit(500)
        .exec();

      const fallbackResult = fallbackOrganizations.map((org) =>
        this.transformOrganizationListData(org),
      );

      console.timeEnd('Fallback query');
      return fallbackResult;
    }
  }

  transformOrganizationData(organizationData: OrganizationModel): Organization_Entity {
    return {
      id: organizationData._id.toString(),
      name: organizationData.name,
      type: organizationData.type,
      domain: organizationData.domain,
      stripe: organizationData.stripe,
      imgUrl: organizationData.imgUrl,
      createdBy: organizationData.createdBy,
      subscriptionDate: organizationData.subscriptionDate,
      organizationAdmins: organizationData.organizationAdmins,
      currentSubscriptionId: organizationData.currentSubscriptionId,
      createdAt: organizationData.createdAt,
    };
  }

  private transformOrganizationListData(org: any): Organization_Entity {
    return {
      id: org._id.toString(),
      name: org.name,
      type: org.type,
      domain: org.domain,
      stripe: org.stripe,
      imgUrl: org.imgUrl,
      createdBy: org.createdBy,
      subscriptionDate: org.subscriptionDate,
      organizationAdmins: org.organizationAdmins,
      currentSubscriptionId: org.currentSubscriptionId,
      createdAt: org.createdAt,
    };
  }
}
