interface MissionActionsProps {
  isConfirming: boolean
  canEdit: boolean
  onEdit: () => void
  onAskDelete: () => void
  onKeep: () => void
  onDelete: () => void
}

export const MissionActions = ({
  isConfirming,
  canEdit,
  onEdit,
  onAskDelete,
  onKeep,
  onDelete,
}: MissionActionsProps) => {
  if (isConfirming) {
    return (
      <div className='m-actions'>
        <button className='btn-danger' onClick={onDelete}>
          Delete
        </button>
        <button className='btn-ghost' onClick={onKeep}>
          Keep
        </button>
      </div>
    )
  }

  return (
    <div className='m-actions'>
      {canEdit && (
        <button className='btn-ghost' onClick={onEdit}>
          Edit
        </button>
      )}
      <button className='btn-ghost' onClick={onAskDelete}>
        Delete
      </button>
    </div>
  )
}
