import { CustomNav } from '@/components'
import { LoaderIcon } from '@/components/ui/icons'
import { useEffect, useState } from 'react'
import { dashboardNavArr, EDashboardTabs } from '../../data/data'
import { useDashboard } from '../../hooks/usedashboard'
import CustomerHealth from '../CustomerHealth/CustomerHealth'
import './Dashboard.scss'
import FilterSection from './FilterSection'
import OrganizationOverview from './OrganizationOverview'

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<EDashboardTabs>(EDashboardTabs.ORGANIZATION_OVERVIEW)

  const {
    dashboardData,
    loading,
    loadingUsers,
    generateData,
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
    writesData,
    selectedOrgIds,
    setSelectedOrgIds,
  } = useDashboard()

  useEffect(() => {
    if (selectedOrgIds.length !== 1) {
      setActiveTab(EDashboardTabs.ORGANIZATION_OVERVIEW)
    }
  }, [selectedOrgIds])

  const {
    writeContentCount,
    writesContent,
    aiWritesCount,
    organizationsCount,
    brands,
    organizations,
    dashboardData: userDashboardData,
  } = dashboardData

  const {} = userDashboardData

  console.log('organizationsCount ==>>>', organizationsCount)

  if (loading) {
    return (
      <div className='loader-container'>
        <LoaderIcon className='spinner' />
      </div>
    )
  }

  return (
    <div className='dashboard'>
      <div className='dashboard__header'>
        <h1>Dashboard</h1>
        <p>Monitor your content generation and user analytics</p>
      </div>

      <FilterSection
        organizations={organizations}
        users={userDashboardData.totalUsers}
        brands={brands}
        activeTab={activeTab}
        selectedOrgIds={selectedOrgIds}
        setSelectedOrgIds={setSelectedOrgIds}
        selectedOrganization={selectedOrganization}
        setSelectedOrganization={setSelectedOrganization}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        selectedBrand={selectedBrand}
        setSelectedBrand={setSelectedBrand}
        startDate={startDate}
        endDate={endDate}
        handleDateRangeChange={handleDateRangeChange}
        handleFilterChange={handleFilterChange}
      />

      <CustomNav
        activeLink={activeTab}
        navLinks={dashboardNavArr}
        handleClick={(tab) => setActiveTab(tab as EDashboardTabs)}
        disabled={loadingUsers || loading}
        disabledTabs={selectedOrgIds.length !== 1 ? [EDashboardTabs.CUSTOMER_HEALTH] : []}
        classes='dashboard__tabs'
        itemClasses='dashboard__tab-item'
      />

      <div className='dashboard__tab-content'>
        {activeTab === EDashboardTabs.ORGANIZATION_OVERVIEW && (
          <OrganizationOverview
            dashboardData={userDashboardData}
            writeContentCount={writeContentCount}
            organizationsCount={organizationsCount}
            brandsCount={brands.length}
            selectedOrganization={selectedOrganization}
            selectedOrgIds={selectedOrgIds}
            loadingUsers={loadingUsers}
            aiWritesCount={aiWritesCount}
            generateData={generateData}
            selectedTimeframe={selectedTimeframe}
            handleTimeframeChange={handleTimeframeChange}
            TIMEFRAME_OPTIONS={TIMEFRAME_OPTIONS}
            ticks={ticks}
            writesContent={writesContent}
            writesData={writesData}
          />
        )}

        {activeTab === EDashboardTabs.CUSTOMER_HEALTH && selectedOrgIds.length === 1 && (
          <CustomerHealth
            organizationId={selectedOrganization?.id || ''}
            brandIds={selectedBrand?.id ? [selectedBrand.id] : brands.map((brand) => brand.id)}
            userIds={
              selectedUser?._id
                ? [selectedUser._id]
                : userDashboardData.totalUsers.map((user) => user._id)
            }
            dependentDataLoading={loadingUsers || loading}
          />
        )}
      </div>
    </div>
  )
}

export default Dashboard
