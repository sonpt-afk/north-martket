import { Button, message, Table, Tooltip, Tag } from 'antd'
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { SetLoader } from '../../redux/loadersSlice'
import { GetProduct, UpdateProductStatus } from '../../apicalls/products'
import moment from 'moment'
import { RunAiReview } from '../../apicalls/ai'
import { Product } from '../../types/product'

const FLAG_LABELS: Record<string, string> = {
  scam_payment: 'Suspected scam payment',
  prohibited_item: 'Prohibited item',
  contact_info: 'Contains contact info (phone/email)',
  misleading_price: 'Misleading price',
  spam: 'Spam',
  low_quality: 'Low-quality listing'
}

const DECISION_LABELS: Record<string, string> = {
  approve: 'Approve',
  reject: 'Reject',
  needs_human: 'Needs human review'
}

const Products = () => {
  const [showProductForm, setShowProductForm] = useState(false)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState(null)

  const dispatch = useDispatch()
  const getData = async () => {
    try {
      dispatch(SetLoader(true))
      const response = await GetProduct(null)
      dispatch(SetLoader(false))
      if (response.success) {
        setProducts(response?.data)
      }
    } catch (error) {
      dispatch(SetLoader(false))
      message.error((error as Error)?.message)
    }
  }

  const onRerun = async (id: string) => {
    dispatch(SetLoader(true))
    const response = await RunAiReview(id)
    dispatch(SetLoader(false))
    if (response.success) getData()
    else message.error(response.message)
  }

  const onStatusUpdate = async (id: string, status: string) => {
    try {
      dispatch(SetLoader(true))
      const response = await UpdateProductStatus(id, status) // Pass status directly, not as object
      dispatch(SetLoader(false))
      if (response.success) {
        message.success(response.message)
        getData()
      } else {
        throw new Error(response.message)
      }
    } catch (error) {
      dispatch(SetLoader(false))
      message.error(error instanceof Error ? error.message : 'An error occurred')
    }
  }
  useEffect(() => {
    getData()
  }, [])

  const columns = [
    { title: 'Name', dataIndex: 'name', align: 'center' },
    {
      title: 'Seller',
      dataIndex: 'seller',
      align: 'center',
      render: (text, record) => {
        return record?.seller?.name
      }
    },
    { title: 'Description', dataIndex: 'description', align: 'center' },
    { title: 'Price', dataIndex: 'price', align: 'center' },
    { title: 'Category', dataIndex: 'category', align: 'center' },
    { title: 'Age', dataIndex: 'age', align: 'center' },
    {
      title: 'Status',
      dataIndex: 'status',
      align: 'center',
      render: (text, record) => {
        return record?.status.toUpperCase()
      }
    },
    {
      title: 'AI review result',
      dataIndex: 'aiReview',
      align: 'center',
      render: (_: unknown, record: Product) => {
        const r = record.aiReview
        if (!r || r.status !== 'done') {
          return (
            <span className='underline cursor-pointer' onClick={() => onRerun(record._id!)}>
              {r?.status === 'running' ? 'Reviewing...' : 'Run AI review'}
            </span>
          )
        }
        const color = r.decision === 'approve' ? 'green' : r.decision === 'reject' ? 'red' : 'orange'
        const target = r.decision === 'approve' ? 'approved' : r.decision === 'reject' ? 'rejected' : null
        return (
          <div className='flex flex-col items-center gap-1'>
            <Tooltip title={[...(r.reasons ?? []), ...(r.flags ?? []).map((f) => FLAG_LABELS[f] ?? f)].join(' • ')}>
              <Tag color={color}>
                {DECISION_LABELS[r.decision ?? ''] ?? r.decision} · risk {r.riskScore}
              </Tag>
            </Tooltip>
            {target && record.status === 'pending' && (
              <span className='underline cursor-pointer' onClick={() => onStatusUpdate(record._id!, target)}>
                Apply AI suggestion
              </span>
            )}
          </div>
        )
      }
    },
    {
      title: 'Action',
      dataIndex: 'action',
      align: 'center',
      render: (text, record) => {
        const { status, _id } = record
        return (
          <div className='flex gap-3'>
            {status === 'pending' && (
              <span className='underline cursor-pointer' onClick={() => onStatusUpdate(_id, 'approved')}>
                Approve
              </span>
            )}
            {status === 'pending' && (
              <span className='underline cursor-pointer' onClick={() => onStatusUpdate(_id, 'rejected')}>
                Reject
              </span>
            )}
            {status === 'approved' && (
              <span className='underline cursor-pointer' onClick={() => onStatusUpdate(_id, 'blocked')}>
                Block
              </span>
            )}
            {status === 'blocked' && (
              <span className='underline cursor-pointer' onClick={() => onStatusUpdate(_id, 'approved')}>
                Unblock
              </span>
            )}
          </div>
        )
      }
    }
  ]
  return (
    <div>
      <Table columns={columns} dataSource={products} />
    </div>
  )
}

export default Products
