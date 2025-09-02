import { useToast } from '@/hooks'
import {
  AnOrganizationItem_Entity,
  BrandSetup_Entity,
  User_DashboardData_Entity,
  User_Entity,
  Write_Entity,
} from '@gql/graphql'
import { addDays, addMonths, format, startOfMonth, startOfWeek, startOfYear } from 'date-fns'
import { useEffect, useState } from 'react'
import { fetchAllOrganizationsList, fetchOrganizationsCount } from '../service'
import {
  getDashboardData,
  getWriteContentCount,
  WriteUseCaseCount_Entity,
} from '../service/dashboard.service'

type DashboardData = {
  writeContentCount: number
  aiWritesCount: number
  writesContent: WriteUseCaseCount_Entity[]
  organizationsCount: number
  brands: BrandSetup_Entity[]
  organizations: AnOrganizationItem_Entity[]
  dashboardData: User_DashboardData_Entity
}

type Timeframe = 'this_week' | 'this_month' | 'this_year'

export const useDashboard = () => {
  const toast = useToast()
  const [loading, setLoading] = useState(true)
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [chartLoading, setChartLoading] = useState(false)
  const [selectedTimeframe, setSelectedTimeframe] = useState('this_month')
  const [selectedOrgIds, setSelectedOrgIds] = useState<string[]>([])
  const [selectedOrganization, setSelectedOrganization] =
    useState<AnOrganizationItem_Entity | null>(null)
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [endDate, setEndDate] = useState<Date | null>(null)
  const [selectedUser, setSelectedUser] = useState<User_Entity | null>(null)
  const [selectedBrand, setSelectedBrand] = useState<BrandSetup_Entity | null>(null)
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    writesContent: [],
    writeContentCount: 0,
    organizationsCount: 0,
    aiWritesCount: 0,
    brands: [],
    organizations: [],
    dashboardData: {
      totalUsers: [],
      totalPaidSubscribers: 0,
      newUsersPerMonth: 0,
      newUsersPerYear: 0,
      maxUsers: 0,
    },
  })
  const [writesContent, setWritesContent] = useState<WriteUseCaseCount_Entity[]>([])
  const [writesData, setWritesData] = useState<Write_Entity[]>([])

  const TIMEFRAME_OPTIONS: { value: Timeframe; label: string }[] = [
    { value: 'this_week', label: 'This Week' },
    { value: 'this_month', label: 'This Month' },
    { value: 'this_year', label: 'This Year' },
  ]

  const getChartDateRange = (timeframe: string) => {
    const now = new Date()
    let startDate: Date
    let endDate: Date = now

    switch (timeframe) {
      case 'this_week':
        const dayOfWeek = now.getDay()
        const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1
        startDate = new Date(now)
        startDate.setDate(now.getDate() - diffToMonday)
        break

      case 'this_month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break

      case 'this_year':
        startDate = new Date(now.getFullYear(), 0, 1)
        break

      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    }

    if (startDate > now) {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
    }

    const startUTC = new Date(
      Date.UTC(startDate.getFullYear(), startDate.getMonth(), startDate.getDate(), 0, 0, 0, 0),
    )

    const endUTC = new Date(
      Date.UTC(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23, 59, 59, 999),
    )

    return {
      start: startUTC.getTime(),
      end: endUTC.getTime(),
    }
  }

  const fetchChartData = async (timeframe: string, clearData: boolean = false) => {
    try {
      const toastId = Date.now().toString()
      toast({
        message: 'Fetching chart data',
        type: 'promise',
        duration: Infinity,
        promiseState: 'loading',
        id: toastId,
      })
      setChartLoading(true)

      const chartDateRange = getChartDateRange(timeframe)
      const writeContentData = await getWriteContentCount({
        startDate: null,
        endDate: null,
        selectedOrgIds: clearData ? [] : selectedOrgIds,
        brandId: clearData ? null : selectedBrand?.id,
        userId: clearData ? null : selectedUser?._id,
        chartStartDate: chartDateRange ? chartDateRange.start : null,
        chartEndDate: chartDateRange ? chartDateRange.end : null,
      })

      setWritesData(writeContentData.writes)
      toast({
        message: 'Chart data fetched successfully',
        type: 'success',
        id: toastId,
      })
    } catch (error) {
      console.error('Chart data fetch error:', error)
    } finally {
      setChartLoading(false)
    }
  }

  const fetchDashboardData = async (
    loader: boolean = false,
    startTime: Date | null,
    endTime: Date | null,
    selectedOrgIds: string[],
    selectedBrand: BrandSetup_Entity | null,
    selectedUser: User_Entity | null,
    fetchOrganizations: boolean = false,
  ) => {
    const toastId = Date.now().toString()
    try {
      if (loader) {
        setLoadingUsers(true)
      } else {
        setLoading(true)
      }
      toast({
        message: 'Fetching dashboard data',
        type: 'promise',
        duration: Infinity,
        promiseState: 'loading',
        id: toastId,
      })

      let dateRange = null
      if (startTime && endTime) {
        const startUTC = new Date(
          Date.UTC(startTime.getFullYear(), startTime.getMonth(), startTime.getDate(), 0, 0, 0, 0),
        )
        const endUTC = new Date(
          Date.UTC(endTime.getFullYear(), endTime.getMonth(), endTime.getDate(), 23, 59, 59, 999),
        )
        dateRange = {
          start: startUTC.getTime(),
          end: endUTC.getTime(),
        }
      }

      const promises: Promise<any>[] = [
        getWriteContentCount({
          startDate: dateRange ? dateRange.start : null,
          endDate: dateRange ? dateRange.end : null,
          selectedOrgIds: selectedOrgIds.length > 0 ? selectedOrgIds : [],
          brandId: selectedBrand?.id,
          userId: selectedUser?._id,
          chartStartDate: null,
          chartEndDate: null,
        }),
        getDashboardData({
          startDate: dateRange ? dateRange.start : null,
          endDate: dateRange ? dateRange.end : null,
          selectedOrgIds,
        }),
        fetchOrganizationsCount({
          startDate: dateRange ? dateRange.start : null,
          endDate: dateRange ? dateRange.end : null,
          organizationId: selectedOrganization ? selectedOrganization.id : null,
        }),
      ]

      if (fetchOrganizations) {
        promises.splice(2, 0, fetchAllOrganizationsList())
      }

      const results = await Promise.all(promises)

      let useCaseData: any
      let dashboardDataResult: any
      let organizations: AnOrganizationItem_Entity[]
      let organizationsCount: any

      if (fetchOrganizations) {
        ;[useCaseData, dashboardDataResult, organizations, organizationsCount] = results
      } else {
        ;[useCaseData, dashboardDataResult, organizationsCount] = results
        organizations = dashboardData.organizations
      }

      const useCaseCounts = useCaseData.useCaseCounts

      setWritesContent(useCaseCounts)
      setDashboardData({
        writeContentCount: useCaseCounts.reduce(
          (total: number, item: any) => total + item.count,
          0,
        ),
        aiWritesCount: useCaseData.aiWritesCount,
        writesContent: useCaseCounts,
        organizationsCount: organizationsCount.organizationsCount,
        brands: organizationsCount.brands,
        organizations: organizations,
        dashboardData: dashboardDataResult,
      })

      if (!loader && selectedOrgIds.length === 0 && organizations.length > 0) {
        const allOrgIds = organizations.map((org: AnOrganizationItem_Entity) => org.id)
        setSelectedOrgIds(allOrgIds)
      }

      toast({
        message: 'Dashboard data fetched successfully',
        type: 'success',
        id: toastId,
      })
    } catch (error) {
      console.error(error)
      toast({
        message: 'Failed to fetch dashboard data',
        type: 'error',
        id: toastId,
      })
    } finally {
      if (loader) {
        setLoadingUsers(false)
      } else {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    fetchDashboardData(false, null, null, [], null, null, true)
    fetchChartData(selectedTimeframe)
  }, [])

  useEffect(() => {
    if (selectedOrgIds.length > 0 || selectedBrand || selectedUser) {
      fetchDashboardData(
        true,
        startDate,
        endDate,
        selectedOrgIds,
        selectedBrand,
        selectedUser,
        false,
      )
      fetchChartData(selectedTimeframe)
    }
  }, [selectedOrgIds, selectedBrand, selectedUser, startDate, endDate])

  const step = dashboardData.dashboardData.maxUsers / 4
  const ticks = [
    0,
    Math.round(step),
    Math.round(step * 2),
    Math.round(step * 3),
    dashboardData.dashboardData.maxUsers,
  ]

  const generateData = (
    selectedTimeframe = 'this_month',
    totalUsers = 1000,
    PaidSubscribers = 300,
  ) => {
    const data = []
    let totalAccounts = totalUsers
    let totalPaidSubscribers = PaidSubscribers

    const now = new Date()

    let count = 30
    let baseDate = now

    if (selectedTimeframe === 'this_week') {
      count = 7
      baseDate = startOfWeek(now, { weekStartsOn: 1 }) // Monday
    } else if (selectedTimeframe === 'this_month') {
      count = 30
      baseDate = startOfMonth(now)
    } else if (selectedTimeframe === 'this_year') {
      count = 12
      baseDate = startOfYear(now)
    }

    for (let i = 0; i < count; i++) {
      let label
      if (selectedTimeframe === 'this_week') {
        label = format(addDays(baseDate, i), 'EEE') // Mon, Tue, ...
      } else if (selectedTimeframe === 'this_month') {
        label = format(addDays(baseDate, i), 'd') // 1, 2, ..., 30
      } else if (selectedTimeframe === 'this_year') {
        label = format(addMonths(baseDate, i), 'MMM') // Jan, Feb, ...
      }

      data.push({
        label,
        totalAccounts,
        totalPaidSubscribers,
      })
    }

    return data
  }

  const handleTimeframeChange = (value: string) => {
    setSelectedTimeframe(value)
    fetchChartData(value)
  }

  const handleDateRangeChange = (start: Date | null, end: Date | null) => {
    setStartDate(start)
    setEndDate(end)
    if (start && end) {
      fetchDashboardData(true, start, end, [], selectedBrand, selectedUser, false)
    }
  }

  const handleFilterChange = (
    selectedOrgIds: string[],
    brand: BrandSetup_Entity | null,
    user: User_Entity | null,
    start: Date | null,
    end: Date | null,
  ) => {
    setSelectedOrganization(null)
    setSelectedOrgIds(selectedOrgIds)
    setSelectedBrand(brand)
    setSelectedUser(user)
    setStartDate(start)
    setEndDate(end)
    fetchDashboardData(true, start, end, selectedOrgIds, brand, user, false)
    fetchChartData(selectedTimeframe, true)
  }

  return {
    generateData,
    dashboardData,
    loading,
    chartLoading,
    loadingUsers,
    TIMEFRAME_OPTIONS,
    selectedTimeframe,
    handleTimeframeChange,
    ticks,
    startDate,
    endDate,
    handleDateRangeChange,
    selectedOrganization,
    setSelectedOrganization,
    selectedUser,
    setSelectedUser,
    selectedBrand,
    setSelectedBrand,
    handleFilterChange,
    writesContent,
    writesData,
    selectedOrgIds,
    setSelectedOrgIds,
  }
}
