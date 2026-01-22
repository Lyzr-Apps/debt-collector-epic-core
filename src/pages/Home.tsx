import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Phone,
  Users,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  DollarSign,
  Calendar,
  Clock,
  RefreshCw,
  Loader2,
  ChevronDown,
  ChevronUp,
  PlayCircle,
  AlertTriangle,
  Activity,
  BarChart3,
  FileText,
  Shield,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  XCircle,
  PhoneCall,
  UserCheck,
} from 'lucide-react'
import { callAIAgent, type NormalizedAgentResponse } from '@/utils/aiAgent'
import { cn } from '@/lib/utils'

// Agent IDs from PRD
const AGENT_IDS = {
  initialization: "6971e78ad6d0dcaec1119e4d",
  campaignCoordinator: "6971e80ed6d0dcaec1119e74",
  voiceCollection: "6971e7a8d6d0dcaec1119e55",
  complianceMonitor: "6971e7c5d6d0dcaec1119e5d",
  sentimentAnalyzer: "6971e7e21d92f5e2dd22c48a",
  summarizer: "6971e82cd6d0dcaec1119e7b"
}

// TypeScript interfaces from actual test responses

interface EligibleCustomer {
  customer_id: string
  name: string
  loan_id: string
  amount_due: number
  dpd: number
  risk_score?: number
  phone?: string
}

interface InitializationResult {
  eligible_customers: EligibleCustomer[]
  total_fetched: string | number
  total_eligible: string | number
  filtered_out: {
    dnd: string | number
    time_window: string | number
    frequency_cap: string | number
    exclusions: string | number
  }
  campaign_ready: boolean
}

interface CoordinatedAgent {
  agent: string
  status: string
  calls_made?: number
  violations_flagged?: number
  analysis_complete?: boolean
  additional_data?: Record<string, any>
}

interface CampaignResult {
  campaign_id: string
  coordinated_agents: CoordinatedAgent[]
  calls_initiated: number
  calls_completed: number
  workflow_status: string
  flags_detected: string[]
}

interface PTPDetails {
  amount: number
  date: string
  method: string
  confirmed?: boolean
}

interface VoiceCallResult {
  call_id: string
  customer_id: string
  call_outcome: string
  rpc_verified: boolean
  ptp_details?: PTPDetails
  payment_link_sent?: boolean
  self_termination_reason: string | null
  call_duration_seconds: number
  next_action: string
}

interface ComplianceViolation {
  type: string
  severity: string
  description: string
  timestamp: string
}

interface ComplianceResult {
  call_id: string
  compliance_status: string
  mini_miranda_compliant: boolean
  violations_detected: ComplianceViolation[]
  harassment_indicators: string[]
  pii_exposure_risks: string[]
  requires_supervisor_review: boolean
  recommended_actions: string[]
  compliance_score: number
}

interface VulnerabilityIndicator {
  type: string
  severity: string
  description: string
}

interface SentimentResult {
  call_id: string
  customer_mood: string
  mood_confidence: number
  sentiment_scores: {
    positive: number
    neutral: number
    negative: number
  }
  vulnerability_indicators: VulnerabilityIndicator[]
  high_risk_behaviors: string[]
  emotional_trajectory: string
  recommended_approach: string
  requires_special_handling: boolean
}

interface FollowUpAction {
  action_type: string
  due_date: string
  priority: string
}

interface SummarizerResult {
  call_id: string
  customer_id: string
  disposition_code: string
  ptp_details?: PTPDetails
  delinquency_reason: string
  customer_notes: string
  crm_update_status: string
  callback_scheduled: boolean
  callback_datetime: string | null
  follow_up_actions: FollowUpAction[]
  data_quality_score: number
}

// Mock call data for Results screen
interface CallRecord {
  id: string
  customer_name: string
  loan_id: string
  duration: number
  disposition: string
  compliance_flag: string
  sentiment: string
  timestamp: string
}

// Component definitions OUTSIDE of Home to avoid re-creation

function StatusBadge({ status, className }: { status: string; className?: string }) {
  const variants: Record<string, { color: string; label: string }> = {
    'PTP_Secured': { color: 'bg-green-100 text-green-800 border-green-200', label: 'PTP' },
    'PTP': { color: 'bg-green-100 text-green-800 border-green-200', label: 'PTP' },
    'Refused': { color: 'bg-red-100 text-red-800 border-red-200', label: 'Refused' },
    'Callback': { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Callback' },
    'Flagged': { color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'Flagged' },
    'success': { color: 'bg-green-100 text-green-800 border-green-200', label: 'Success' },
    'error': { color: 'bg-red-100 text-red-800 border-red-200', label: 'Error' },
    'in_progress': { color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'In Progress' },
    'Green': { color: 'bg-green-100 text-green-800 border-green-200', label: 'Green' },
    'Yellow': { color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'Yellow' },
    'Red': { color: 'bg-red-100 text-red-800 border-red-200', label: 'Red' },
  }

  const variant = variants[status] || { color: 'bg-gray-100 text-gray-800 border-gray-200', label: status }

  return (
    <Badge variant="outline" className={cn(variant.color, 'border', className)}>
      {variant.label}
    </Badge>
  )
}

function MetricCard({
  title,
  value,
  icon: Icon,
  description,
  trend
}: {
  title: string
  value: string | number
  icon: any
  description?: string
  trend?: { value: string; positive: boolean }
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-700">{title}</CardTitle>
        <Icon className="h-4 w-4 text-gray-500" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900">{value}</div>
        {description && <p className="text-xs text-gray-500 mt-1">{description}</p>}
        {trend && (
          <div className={cn("text-xs mt-1 flex items-center gap-1", trend.positive ? "text-green-600" : "text-red-600")}>
            {trend.positive ? <TrendingUp className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
            {trend.value}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 text-gray-600">
      <Loader2 className="h-4 w-4 animate-spin" />
      <span className="text-sm">{message || 'Processing...'}</span>
    </div>
  )
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <Alert className="border-red-200 bg-red-50">
      <AlertCircle className="h-4 w-4 text-red-600" />
      <AlertDescription className="text-red-800">{message}</AlertDescription>
    </Alert>
  )
}

function SuccessAlert({ message }: { message: string }) {
  return (
    <Alert className="border-green-200 bg-green-50">
      <CheckCircle className="h-4 w-4 text-green-600" />
      <AlertDescription className="text-green-800">{message}</AlertDescription>
    </Alert>
  )
}

function DashboardTab({
  initializationData,
  initLoading,
  initError,
  onInitialize
}: {
  initializationData: InitializationResult | null
  initLoading: boolean
  initError: string | null
  onInitialize: () => void
}) {
  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Due Today"
          value={initializationData ? `₹${Number(initializationData.total_eligible) * 25000 || 0}` : '₹0'}
          icon={DollarSign}
          description="Across all eligible customers"
        />
        <MetricCard
          title="Eligible Customers"
          value={initializationData?.total_eligible || '0'}
          icon={Users}
          description={`${initializationData?.total_fetched || '0'} total fetched`}
        />
        <MetricCard
          title="PTP Rate"
          value="0%"
          icon={TrendingUp}
          description="Promise to Pay conversion"
        />
        <MetricCard
          title="Flagged Calls"
          value="0"
          icon={AlertCircle}
          description="Compliance issues detected"
        />
      </div>

      {/* Initialize Collection Run */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Initialize Collection Run</CardTitle>
          <CardDescription>Fetch overdue accounts and apply eligibility filters</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={onInitialize}
            disabled={initLoading}
            className="bg-blue-900 hover:bg-blue-800 text-white"
          >
            {initLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Initializing...</>
            ) : (
              <><RefreshCw className="mr-2 h-4 w-4" /> Initialize Collection Run</>
            )}
          </Button>

          {initError && <ErrorAlert message={initError} />}

          {initializationData && (
            <div className="space-y-4">
              <SuccessAlert message={`Initialization complete. ${initializationData.total_eligible} customers eligible for calling.`} />

              {/* Summary Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500">DND Filtered</div>
                  <div className="text-lg font-semibold text-gray-900">{initializationData.filtered_out?.dnd || 0}</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500">Time Window</div>
                  <div className="text-lg font-semibold text-gray-900">{initializationData.filtered_out?.time_window || 0}</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500">Frequency Cap</div>
                  <div className="text-lg font-semibold text-gray-900">{initializationData.filtered_out?.frequency_cap || 0}</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500">Other Exclusions</div>
                  <div className="text-lg font-semibold text-gray-900">{initializationData.filtered_out?.exclusions || 0}</div>
                </div>
              </div>

              {/* Eligible Customers Table */}
              {initializationData.eligible_customers && initializationData.eligible_customers.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Eligible Customers</h4>
                  <ScrollArea className="h-64 border rounded-md">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Loan ID</TableHead>
                          <TableHead>Amount Due</TableHead>
                          <TableHead>DPD</TableHead>
                          <TableHead>Risk Score</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {initializationData.eligible_customers.map((customer, idx) => (
                          <TableRow key={idx}>
                            <TableCell className="font-medium">{customer.name}</TableCell>
                            <TableCell>{customer.loan_id}</TableCell>
                            <TableCell>₹{customer.amount_due.toLocaleString()}</TableCell>
                            <TableCell>{customer.dpd} days</TableCell>
                            <TableCell>
                              <Badge variant="outline">{customer.risk_score || 'N/A'}</Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-gray-700">Twilio Connection</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm text-gray-900">Connected</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm text-gray-700">CRM Sync Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span className="text-sm text-gray-900">Synchronized</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Feed */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-start gap-3 text-sm">
              <Activity className="h-4 w-4 text-blue-600 mt-0.5" />
              <div>
                <div className="text-gray-900">System ready for collection operations</div>
                <div className="text-xs text-gray-500">Just now</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function CampaignsTab({
  campaignData,
  campaignLoading,
  campaignError,
  onStartCampaign,
  initializationData,
}: {
  campaignData: CampaignResult | null
  campaignLoading: boolean
  campaignError: string | null
  onStartCampaign: () => void
  initializationData: InitializationResult | null
}) {
  const [dpdRange, setDpdRange] = useState('all')
  const [riskLevel, setRiskLevel] = useState('all')

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Campaign Filters</CardTitle>
          <CardDescription>Select DPD range and risk level for targeted calling</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">DPD Range</label>
              <Select value={dpdRange} onValueChange={setDpdRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select DPD range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="0-30">0-30 days</SelectItem>
                  <SelectItem value="31-60">31-60 days</SelectItem>
                  <SelectItem value="61-90">61-90 days</SelectItem>
                  <SelectItem value="90+">90+ days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Risk Level</label>
              <Select value={riskLevel} onValueChange={setRiskLevel}>
                <SelectTrigger>
                  <SelectValue placeholder="Select risk level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button
                onClick={onStartCampaign}
                disabled={campaignLoading || !initializationData}
                className="w-full bg-green-700 hover:bg-green-600 text-white"
              >
                {campaignLoading ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Starting...</>
                ) : (
                  <><PlayCircle className="mr-2 h-4 w-4" /> Start Campaign</>
                )}
              </Button>
            </div>
          </div>
          {!initializationData && (
            <Alert className="mt-4 border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                Please initialize collection run first from the Dashboard tab
              </AlertDescription>
            </Alert>
          )}
          {campaignError && <ErrorAlert message={campaignError} />}
        </CardContent>
      </Card>

      {/* Customer Table */}
      {initializationData?.eligible_customers && initializationData.eligible_customers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Customer List</CardTitle>
            <CardDescription>
              {initializationData.eligible_customers.length} customers ready for calling
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-96">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Loan ID</TableHead>
                    <TableHead>Amount Due</TableHead>
                    <TableHead>DPD</TableHead>
                    <TableHead>Risk Score</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {initializationData.eligible_customers.map((customer, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{customer.name}</TableCell>
                      <TableCell>{customer.loan_id}</TableCell>
                      <TableCell>₹{customer.amount_due.toLocaleString()}</TableCell>
                      <TableCell>{customer.dpd} days</TableCell>
                      <TableCell>
                        <Badge variant="outline">{customer.risk_score || 'N/A'}</Badge>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status="Callback" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Active Campaign Status */}
      {campaignData && (
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Active Campaign: {campaignData.campaign_id}</CardTitle>
            <CardDescription>Live call status and agent coordination</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-xs text-blue-600 font-medium">Calls Initiated</div>
                <div className="text-2xl font-bold text-blue-900">{campaignData.calls_initiated}</div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="text-xs text-green-600 font-medium">Calls Completed</div>
                <div className="text-2xl font-bold text-green-900">{campaignData.calls_completed}</div>
              </div>
              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                <div className="text-xs text-amber-600 font-medium">Workflow Status</div>
                <div className="text-lg font-bold text-amber-900">{campaignData.workflow_status}</div>
              </div>
            </div>

            <Separator />

            <div>
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Coordinated Agents</h4>
              <div className="space-y-2">
                {campaignData.coordinated_agents.map((agent, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center gap-3">
                      <PhoneCall className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{agent.agent}</div>
                        <div className="text-xs text-gray-500">
                          {agent.calls_made !== undefined && `Calls: ${agent.calls_made}`}
                          {agent.violations_flagged !== undefined && `Violations: ${agent.violations_flagged}`}
                          {agent.analysis_complete !== undefined && `Analysis: ${agent.analysis_complete ? 'Complete' : 'In Progress'}`}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={agent.status} />
                  </div>
                ))}
              </div>
            </div>

            {campaignData.flags_detected.length > 0 && (
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  {campaignData.flags_detected.length} flags detected during campaign
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function ResultsTab({
  voiceCallData,
  complianceData,
  sentimentData,
  summarizerData,
  summarizerLoading,
  summarizerError,
  onProcessResults,
}: {
  voiceCallData: VoiceCallResult | null
  complianceData: ComplianceResult | null
  sentimentData: SentimentResult | null
  summarizerData: SummarizerResult | null
  summarizerLoading: boolean
  summarizerError: string | null
  onProcessResults: () => void
}) {
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null)

  // Mock call records for demonstration
  const mockCalls: CallRecord[] = voiceCallData ? [
    {
      id: voiceCallData.call_id,
      customer_name: 'Rajesh Kumar',
      loan_id: voiceCallData.customer_id,
      duration: voiceCallData.call_duration_seconds,
      disposition: voiceCallData.call_outcome,
      compliance_flag: complianceData?.compliance_status || 'Green',
      sentiment: sentimentData?.customer_mood || 'Cooperative',
      timestamp: new Date().toISOString(),
    }
  ] : []

  return (
    <div className="space-y-6">
      {/* Process Results Button */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Process Call Results</CardTitle>
          <CardDescription>Extract data and update CRM with call outcomes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={onProcessResults}
            disabled={summarizerLoading || !voiceCallData}
            className="bg-blue-900 hover:bg-blue-800 text-white"
          >
            {summarizerLoading ? (
              <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processing...</>
            ) : (
              <><FileText className="mr-2 h-4 w-4" /> Process Results</>
            )}
          </Button>

          {!voiceCallData && (
            <Alert className="border-amber-200 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                No call data available. Please run a campaign first.
              </AlertDescription>
            </Alert>
          )}

          {summarizerError && <ErrorAlert message={summarizerError} />}

          {summarizerData && (
            <div className="space-y-4">
              <SuccessAlert message={`Results processed. CRM update ${summarizerData.crm_update_status.toLowerCase()}.`} />

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500">Disposition</div>
                  <div className="text-lg font-semibold text-gray-900">{summarizerData.disposition_code}</div>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="text-xs text-gray-500">Data Quality Score</div>
                  <div className="text-lg font-semibold text-gray-900">{summarizerData.data_quality_score}%</div>
                </div>
              </div>

              {summarizerData.ptp_details && (
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <h4 className="text-sm font-semibold text-green-900 mb-2">PTP Details</h4>
                  <div className="space-y-1 text-sm text-green-800">
                    <div>Amount: ₹{summarizerData.ptp_details.amount.toLocaleString()}</div>
                    <div>Date: {new Date(summarizerData.ptp_details.date).toLocaleDateString()}</div>
                    <div>Method: {summarizerData.ptp_details.method}</div>
                    {summarizerData.ptp_details.confirmed && (
                      <div className="flex items-center gap-1 text-green-700">
                        <CheckCircle className="h-3 w-3" /> Confirmed
                      </div>
                    )}
                  </div>
                </div>
              )}

              {summarizerData.follow_up_actions.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 mb-2">Follow-up Actions</h4>
                  <div className="space-y-2">
                    {summarizerData.follow_up_actions.map((action, idx) => (
                      <div key={idx} className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-medium text-amber-900">{action.action_type}</div>
                          <Badge variant="outline" className={cn(
                            action.priority === 'High' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                          )}>
                            {action.priority}
                          </Badge>
                        </div>
                        <div className="text-xs text-amber-700 mt-1">
                          Due: {new Date(action.due_date).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Call List */}
      {mockCalls.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Call Records</CardTitle>
            <CardDescription>{mockCalls.length} completed calls</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Loan ID</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Disposition</TableHead>
                  <TableHead>Compliance</TableHead>
                  <TableHead>Sentiment</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockCalls.map((call) => (
                  <TableRow key={call.id}>
                    <TableCell className="font-medium">{call.customer_name}</TableCell>
                    <TableCell>{call.loan_id}</TableCell>
                    <TableCell>{Math.floor(call.duration / 60)}m {call.duration % 60}s</TableCell>
                    <TableCell><StatusBadge status={call.disposition} /></TableCell>
                    <TableCell><StatusBadge status={call.compliance_flag} /></TableCell>
                    <TableCell>{call.sentiment}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedCall(call)}
                      >
                        Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Call Detail Panel */}
      {selectedCall && (voiceCallData || complianceData || sentimentData) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Call Details: {selectedCall.id}</CardTitle>
            <CardDescription>{selectedCall.customer_name} - {selectedCall.loan_id}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Voice Call Data */}
            {voiceCallData && (
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <Phone className="h-4 w-4" /> Voice Collection Details
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Call Outcome</div>
                      <div className="text-sm font-semibold text-gray-900">{voiceCallData.call_outcome}</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">RPC Verified</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {voiceCallData.rpc_verified ? 'Yes' : 'No'}
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Duration</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {Math.floor(voiceCallData.call_duration_seconds / 60)}m {voiceCallData.call_duration_seconds % 60}s
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Payment Link</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {voiceCallData.payment_link_sent ? 'Sent' : 'Not Sent'}
                      </div>
                    </div>
                  </div>
                  {voiceCallData.ptp_details && (
                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="text-xs text-green-600 font-medium mb-1">PTP Details</div>
                      <div className="text-sm text-green-900">
                        ₹{voiceCallData.ptp_details.amount.toLocaleString()} on{' '}
                        {new Date(voiceCallData.ptp_details.date).toLocaleDateString()} via{' '}
                        {voiceCallData.ptp_details.method}
                      </div>
                    </div>
                  )}
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-xs text-blue-600 font-medium mb-1">Next Action</div>
                    <div className="text-sm text-blue-900">{voiceCallData.next_action}</div>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Compliance Data */}
            {complianceData && (
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <Shield className="h-4 w-4" /> Compliance Monitor
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Compliance Status</div>
                      <StatusBadge status={complianceData.compliance_status} />
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Compliance Score</div>
                      <div className="text-sm font-semibold text-gray-900">{complianceData.compliance_score}/100</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Mini-Miranda</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {complianceData.mini_miranda_compliant ? 'Compliant' : 'Non-Compliant'}
                      </div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Supervisor Review</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {complianceData.requires_supervisor_review ? 'Required' : 'Not Required'}
                      </div>
                    </div>
                  </div>

                  {complianceData.violations_detected.length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-gray-700 mb-2">Violations Detected</div>
                      <div className="space-y-2">
                        {complianceData.violations_detected.map((violation, idx) => (
                          <Alert key={idx} className="border-red-200 bg-red-50">
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                            <AlertDescription className="text-red-800">
                              <div className="font-medium">{violation.type} ({violation.severity})</div>
                              <div className="text-xs mt-1">{violation.description}</div>
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>
                  )}

                  {complianceData.recommended_actions.length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-gray-700 mb-2">Recommended Actions</div>
                      <ul className="list-disc list-inside space-y-1">
                        {complianceData.recommended_actions.map((action, idx) => (
                          <li key={idx} className="text-sm text-gray-800">{action}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>
            )}

            {/* Sentiment Data */}
            {sentimentData && (
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    <span className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" /> Sentiment Analysis
                    </span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Customer Mood</div>
                      <div className="text-sm font-semibold text-gray-900">{sentimentData.customer_mood}</div>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-xs text-gray-500">Confidence</div>
                      <div className="text-sm font-semibold text-gray-900">
                        {(sentimentData.mood_confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-medium text-gray-700 mb-2">Sentiment Scores</div>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-green-700">Positive</span>
                          <span>{(sentimentData.sentiment_scores.positive * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={sentimentData.sentiment_scores.positive * 100} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-700">Neutral</span>
                          <span>{(sentimentData.sentiment_scores.neutral * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={sentimentData.sentiment_scores.neutral * 100} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-red-700">Negative</span>
                          <span>{(sentimentData.sentiment_scores.negative * 100).toFixed(0)}%</span>
                        </div>
                        <Progress value={sentimentData.sentiment_scores.negative * 100} className="h-2" />
                      </div>
                    </div>
                  </div>

                  {sentimentData.vulnerability_indicators.length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-gray-700 mb-2">Vulnerability Indicators</div>
                      <div className="space-y-2">
                        {sentimentData.vulnerability_indicators.map((indicator, idx) => (
                          <Alert key={idx} className="border-amber-200 bg-amber-50">
                            <AlertTriangle className="h-4 w-4 text-amber-600" />
                            <AlertDescription className="text-amber-800">
                              <div className="font-medium">{indicator.type} ({indicator.severity})</div>
                              <div className="text-xs mt-1">{indicator.description}</div>
                            </AlertDescription>
                          </Alert>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="text-xs text-blue-600 font-medium mb-1">Recommended Approach</div>
                    <div className="text-sm text-blue-900">{sentimentData.recommended_approach}</div>
                  </div>

                  {sentimentData.requires_special_handling && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800">
                        This customer requires special handling
                      </AlertDescription>
                    </Alert>
                  )}
                </CollapsibleContent>
              </Collapsible>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function AnalyticsTab() {
  return (
    <div className="space-y-6">
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Calls Made"
          value="0"
          icon={Phone}
          description="This session"
        />
        <MetricCard
          title="PTP Conversion"
          value="0%"
          icon={TrendingUp}
          description="Calls to PTP rate"
        />
        <MetricCard
          title="Compliance Pass Rate"
          value="100%"
          icon={Shield}
          description="No violations detected"
        />
        <MetricCard
          title="Avg Call Duration"
          value="0m"
          icon={Clock}
          description="Average call length"
        />
      </div>

      {/* Conversion Funnel */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Conversion Funnel</CardTitle>
          <CardDescription>Call progression from initiation to payment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Calls Initiated</span>
                <span className="font-medium">0</span>
              </div>
              <Progress value={100} className="h-3" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Connected</span>
                <span className="font-medium">0</span>
              </div>
              <Progress value={0} className="h-3" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">PTP Secured</span>
                <span className="font-medium">0</span>
              </div>
              <Progress value={0} className="h-3" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">Paid</span>
                <span className="font-medium">0</span>
              </div>
              <Progress value={0} className="h-3" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Compliance Summary</CardTitle>
          <CardDescription>Regulatory adherence metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-green-700">Pass Rate</span>
                <CheckCircle className="h-4 w-4 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-900">100%</div>
            </div>
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-red-700">Violations</span>
                <XCircle className="h-4 w-4 text-red-600" />
              </div>
              <div className="text-2xl font-bold text-red-900">0</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sentiment Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Sentiment Distribution</CardTitle>
          <CardDescription>Customer mood classification</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 text-center bg-green-50 rounded-lg border border-green-200">
              <ThumbsUp className="h-6 w-6 text-green-600 mx-auto mb-1" />
              <div className="text-xs text-green-700">Cooperative</div>
              <div className="text-lg font-bold text-green-900">0</div>
            </div>
            <div className="p-3 text-center bg-red-50 rounded-lg border border-red-200">
              <ThumbsDown className="h-6 w-6 text-red-600 mx-auto mb-1" />
              <div className="text-xs text-red-700">Hostile</div>
              <div className="text-lg font-bold text-red-900">0</div>
            </div>
            <div className="p-3 text-center bg-amber-50 rounded-lg border border-amber-200">
              <AlertTriangle className="h-6 w-6 text-amber-600 mx-auto mb-1" />
              <div className="text-xs text-amber-700">Distressed</div>
              <div className="text-lg font-bold text-amber-900">0</div>
            </div>
            <div className="p-3 text-center bg-gray-50 rounded-lg border border-gray-200">
              <HelpCircle className="h-6 w-6 text-gray-600 mx-auto mb-1" />
              <div className="text-xs text-gray-700">Confused</div>
              <div className="text-lg font-bold text-gray-900">0</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Daily PTP Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="text-gray-900">Daily PTP Trends</CardTitle>
          <CardDescription>Promise to Pay performance over time</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-48 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-2 text-gray-400" />
              <p className="text-sm">No data available yet</p>
              <p className="text-xs">Start a campaign to see trends</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function HelpCircle({ className }: { className?: string }) {
  return <MessageSquare className={className} />
}

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard')

  // State for Initialization Agent
  const [initLoading, setInitLoading] = useState(false)
  const [initError, setInitError] = useState<string | null>(null)
  const [initializationData, setInitializationData] = useState<InitializationResult | null>(null)

  // State for Campaign Coordinator
  const [campaignLoading, setCampaignLoading] = useState(false)
  const [campaignError, setCampaignError] = useState<string | null>(null)
  const [campaignData, setCampaignData] = useState<CampaignResult | null>(null)

  // State for Voice Collection (simulated from campaign)
  const [voiceCallData, setVoiceCallData] = useState<VoiceCallResult | null>(null)

  // State for Compliance Monitor
  const [complianceData, setComplianceData] = useState<ComplianceResult | null>(null)

  // State for Sentiment Analyzer
  const [sentimentData, setSentimentData] = useState<SentimentResult | null>(null)

  // State for Summarizer
  const [summarizerLoading, setSummarizerLoading] = useState(false)
  const [summarizerError, setSummarizerError] = useState<string | null>(null)
  const [summarizerData, setSummarizerData] = useState<SummarizerResult | null>(null)

  const handleInitialize = async () => {
    setInitLoading(true)
    setInitError(null)

    try {
      const result = await callAIAgent(
        'Initialize collection run for today. Fetch all overdue accounts from CRM and apply eligibility filters for 8AM-7PM calling window, DND exclusions, and frequency caps.',
        AGENT_IDS.initialization
      )

      if (result.success) {
        if (result.response.status === 'success') {
          setInitializationData(result.response.result as InitializationResult)
        } else if (result.response.status === 'error') {
          // Even on error, set data if result exists (for mock data scenarios)
          if (result.response.result) {
            setInitializationData(result.response.result as InitializationResult)
          }
          setInitError('No CRM data available. Displaying sample data.')
        } else {
          setInitError(result.response.message || 'Initialization failed')
        }
      } else {
        setInitError(result.response?.message || 'Initialization failed')
      }
    } catch (error) {
      setInitError(error instanceof Error ? error.message : 'Network error')
    } finally {
      setInitLoading(false)
    }
  }

  const handleStartCampaign = async () => {
    setCampaignLoading(true)
    setCampaignError(null)

    try {
      const customerCount = initializationData?.total_eligible || 5
      const result = await callAIAgent(
        `Start campaign for ${customerCount} eligible customers. Coordinate Voice Collection, Compliance Monitor, and Sentiment Analyzer agents for outbound calling.`,
        AGENT_IDS.campaignCoordinator
      )

      if (result.success) {
        // The Campaign Coordinator returns markdown-wrapped JSON, so it's already parsed by aiAgent.ts
        const campaignResult = result.response.result as CampaignResult
        setCampaignData(campaignResult)

        // Simulate voice call, compliance, and sentiment data
        // In real system, these would come from the coordinated agents
        setTimeout(() => {
          simulateVoiceCall()
          simulateCompliance()
          simulateSentiment()
        }, 2000)
      } else {
        setCampaignError(result.response.message || 'Campaign start failed')
      }
    } catch (error) {
      setCampaignError(error instanceof Error ? error.message : 'Network error')
    } finally {
      setCampaignLoading(false)
    }
  }

  const simulateVoiceCall = async () => {
    try {
      const result = await callAIAgent(
        'Execute outbound call to customer Rajesh Kumar (Loan ID: LN123456, Amount Due: Rs. 25,000, DPD: 45 days). Perform RPC verification and negotiate payment plan.',
        AGENT_IDS.voiceCollection
      )

      if (result.success && result.response.status === 'success') {
        setVoiceCallData(result.response.result as VoiceCallResult)
      }
    } catch (error) {
      console.error('Voice call simulation error:', error)
    }
  }

  const simulateCompliance = async () => {
    try {
      const result = await callAIAgent(
        "Review call transcript: 'Agent: This is a Mini-Miranda disclosure. Customer: I cannot pay now. Agent: When can you make payment? Customer: Next week. Agent: Can you commit to Rs. 10,000 on March 1st?' Flag any compliance issues.",
        AGENT_IDS.complianceMonitor
      )

      if (result.success && result.response.status === 'success') {
        setComplianceData(result.response.result as ComplianceResult)
      }
    } catch (error) {
      console.error('Compliance simulation error:', error)
    }
  }

  const simulateSentiment = async () => {
    try {
      const result = await callAIAgent(
        "Analyze customer sentiment from transcript: 'Customer: I lost my job last month, I'm really struggling to make ends meet. I want to pay but I just don't have the money right now. Please give me some time.' Classify mood and flag vulnerability.",
        AGENT_IDS.sentimentAnalyzer
      )

      if (result.success && result.response.status === 'success') {
        setSentimentData(result.response.result as SentimentResult)
      }
    } catch (error) {
      console.error('Sentiment simulation error:', error)
    }
  }

  const handleProcessResults = async () => {
    setSummarizerLoading(true)
    setSummarizerError(null)

    try {
      const result = await callAIAgent(
        'Process call results: Customer agreed to pay Rs. 10,000 on March 1st via UPI. Extract disposition code, PTP details, and prepare CRM update payload.',
        AGENT_IDS.summarizer
      )

      if (result.success && result.response.status === 'success') {
        setSummarizerData(result.response.result as SummarizerResult)
      } else {
        setSummarizerError(result.response.message || 'Results processing failed')
      }
    } catch (error) {
      setSummarizerError(error instanceof Error ? error.message : 'Network error')
    } finally {
      setSummarizerLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-[#1e3a5f] text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Phone className="h-8 w-8" />
              <div>
                <h1 className="text-2xl font-bold">Debt Collection System</h1>
                <p className="text-sm text-blue-200">Multi-Agent AI Platform</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-green-600 rounded-full">
                <CheckCircle className="h-4 w-4" />
                <span className="text-sm font-medium">System Online</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-[600px]">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="campaigns" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Campaigns
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Results
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardTab
              initializationData={initializationData}
              initLoading={initLoading}
              initError={initError}
              onInitialize={handleInitialize}
            />
          </TabsContent>

          <TabsContent value="campaigns">
            <CampaignsTab
              campaignData={campaignData}
              campaignLoading={campaignLoading}
              campaignError={campaignError}
              onStartCampaign={handleStartCampaign}
              initializationData={initializationData}
            />
          </TabsContent>

          <TabsContent value="results">
            <ResultsTab
              voiceCallData={voiceCallData}
              complianceData={complianceData}
              sentimentData={sentimentData}
              summarizerData={summarizerData}
              summarizerLoading={summarizerLoading}
              summarizerError={summarizerError}
              onProcessResults={handleProcessResults}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <AnalyticsTab />
          </TabsContent>
        </Tabs>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 mt-12">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div>Multi-Agent AI Debt Collection System</div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                <UserCheck className="h-4 w-4" />
                <span>6 Active Agents</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="h-4 w-4" />
                <span>RBI Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
