import { execute } from '@apollo'
import {
  AllBrandsUniquesName_Entity,
  AnOrganizationDetails_Entity,
  AnOrganizationUsers_Entity,
  BrandSetup_Entity,
  Ok_Response,
  Organization_AddNewUsers_Dto,
  Organization_BuyAdditionalSeats_Dto,
  Organization_Entity,
  Organization_GetOrganizationsByDomain_Dto,
  Organization_LoginUserInOrganizationFirstBrand_Dto,
  Organization_OnBoarding_Dto,
  Organization_SwitchBrand_Dto,
  Organization_SwitchOrganization_Dto,
  Organization_Token_Entity,
  Organization_UpdateAnOrganizationDetails_Dto,
  Organization_UpdateOrganizationUser_Dto,
  WriteContent_CheckOrganizationHealth_Dto,
  WriteContent_CheckOrganizationHealth_Entity,
} from '@gql/graphql'
import {
  BrandSetup_GetCurrentUserBrandsList_Query,
  Organization_AddNewUsers_Mutation,
  Organization_BuyAdditionalSeats_Mutation,
  Organization_GetAllBrandsUniquesName_Query,
  Organization_GetAnOrganizationDetails_Query,
  Organization_GetAnOrganizationUsers_Query,
  Organization_GetDomainOrganizations_Query,
  Organization_GetUserOrganizations_Query,
  Organization_LoginUserInOrganizationFirstBrand_Query,
  Organization_OnBoarding_Mutation,
  Organization_SwitchBrand_Query,
  Organization_SwitchOrganization_Query,
  Organization_UpdateAnOrganizationDetails_Mutation,
  Organization_UpdateOrganizationUser_Mutation,
  WriteContent_CheckOrganizationHealth_Query,
} from '../gql/organization.gql'

export const getUserOrganizations = async () => {
  const data = await execute<Organization_Entity[]>(Organization_GetUserOrganizations_Query)
  return data
}

export const getOrganizationsOfDomains = async (
  input: Organization_GetOrganizationsByDomain_Dto,
) => {
  const data = await execute<Organization_Entity[], Organization_GetOrganizationsByDomain_Dto>(
    Organization_GetDomainOrganizations_Query,
    input,
  )
  return data
}

export const organizationOnboarding = async (input: Organization_OnBoarding_Dto) => {
  const data = await execute<Organization_Token_Entity, Organization_OnBoarding_Dto>(
    Organization_OnBoarding_Mutation,
    input,
  )
  return data
}

export const getOrganizationDetails = async () => {
  const data = await execute<AnOrganizationDetails_Entity>(
    Organization_GetAnOrganizationDetails_Query,
  )
  return data
}
export const getOrganizationUsers = async () => {
  const data = await execute<AnOrganizationUsers_Entity[]>(
    Organization_GetAnOrganizationUsers_Query,
  )
  return data
}

export const updateOrganizationUser = async (input: Organization_UpdateOrganizationUser_Dto) => {
  const data = await execute<Ok_Response, Organization_UpdateOrganizationUser_Dto>(
    Organization_UpdateOrganizationUser_Mutation,
    input,
  )
  return data
}

export const getUserBrandsList = async () => {
  const data = await execute<BrandSetup_Entity[]>(BrandSetup_GetCurrentUserBrandsList_Query)
  return data
}

export const addNewUserToOrganization = async (input: Organization_AddNewUsers_Dto) => {
  const data = await execute<Ok_Response, Organization_AddNewUsers_Dto>(
    Organization_AddNewUsers_Mutation,
    input,
  )
  return data
}

export const loginToFirstOrganization = async (
  input: Organization_LoginUserInOrganizationFirstBrand_Dto,
) => {
  const data = await execute<
    Organization_Token_Entity,
    Organization_LoginUserInOrganizationFirstBrand_Dto
  >(Organization_LoginUserInOrganizationFirstBrand_Query, input)
  return data
}

export const updateOrganizationDetailsById = async (
  input: Organization_UpdateAnOrganizationDetails_Dto,
) => {
  const data = await execute<Ok_Response, Organization_UpdateAnOrganizationDetails_Dto>(
    Organization_UpdateAnOrganizationDetails_Mutation,
    input,
  )
  return data
}

export const loginOrSwitchOrganizationByOrgId = async (
  input: Organization_LoginUserInOrganizationFirstBrand_Dto,
) => {
  const data = await execute<Organization_Token_Entity, Organization_SwitchOrganization_Dto>(
    Organization_SwitchOrganization_Query,
    input,
  )
  return data
}

export const SwitchBrand = async (input: Organization_SwitchBrand_Dto) => {
  const data = await execute<Organization_Token_Entity, Organization_SwitchBrand_Dto>(
    Organization_SwitchBrand_Query,
    input,
  )
  return data
}

export const getAllBrandsUniquesName = async () => {
  const data = await execute<AllBrandsUniquesName_Entity[]>(
    Organization_GetAllBrandsUniquesName_Query,
  )
  return data
}

export const buyOrganizationAdditionalSeats = async (
  input: Organization_BuyAdditionalSeats_Dto,
) => {
  const data = await execute<Ok_Response, Organization_BuyAdditionalSeats_Dto>(
    Organization_BuyAdditionalSeats_Mutation,
    input,
  )
  return data
}

export const checkOrganizationHealth = async (input: WriteContent_CheckOrganizationHealth_Dto) => {
  const data = await execute<
    WriteContent_CheckOrganizationHealth_Entity,
    WriteContent_CheckOrganizationHealth_Dto
  >(WriteContent_CheckOrganizationHealth_Query, input)
  return data
}
