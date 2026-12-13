import { useEffect, useState } from "react"

import { DndContext, PointerSensor, KeyboardSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core"
import { restrictToFirstScrollableAncestor, restrictToWindowEdges } from "@dnd-kit/modifiers"
import {
  SortableContext,
  rectSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
} from "@dnd-kit/sortable"

import { CSS } from "@dnd-kit/utilities"

import { Box, Button, Paper, Typography, IconButton, CircularProgress } from "@mui/material"

import DragIndicatorIcon from "@mui/icons-material/DragIndicator"

import { useHatReorder } from "./service/mutation"
import { useHatGets } from "./service/queries"

function SortableTheme({ theme }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: theme.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : "auto",
    position: "relative",
  }

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      elevation={isDragging ? 6 : 1}
      sx={{
        width: "100%",
        minWidth: 0,
        p: 1,
        borderRadius: 2,
        border: "1px solid",
        borderColor: isDragging ? "primary.main" : "divider",
        opacity: isDragging ? 0.85 : 1,
        overflow: "hidden",
        boxSizing: "border-box",
        transition: "border-color 0.2s",
      }}
    >
      {/* Image */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
        }}
      >
        <Box
          component="img"
          src={theme.thumbnail}
          alt={theme.name}
          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: 1.5,
            display: "block",
          }}
        />

        {/* Drag button */}
        <IconButton
          {...attributes}
          {...listeners}
          aria-label={`Kéo sắp xếp ${theme.name}`}
          size="small"
          sx={{
            position: "absolute",
            top: 6,
            right: 6,
            width: 34,
            height: 34,
            bgcolor: "rgba(255,255,255,0.95)",
            color: "text.primary",
            boxShadow: 1,
            cursor: "grab",
            touchAction: "none",
            "&:hover": {
              bgcolor: "white",
              color: "primary.main",
            },
            "&:active": {
              cursor: "grabbing",
            },
          }}
        >
          <DragIndicatorIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Information */}
      <Box sx={{ pt: 1 }}>
        <Typography
          fontWeight={600}
          fontSize={14}
          sx={{
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
          title={theme.name}
        >
          {theme.name}
        </Typography>

        <Typography
          variant="body2"
          color="text.secondary"
          fontWeight={600}
          sx={{ mt: 0.3 }}
        >
          {Number(theme.price).toLocaleString("vi-VN")}đ
        </Typography>
      </Box>
    </Paper>
  )
}

function ReorderHat() {
  const [themes, setThemes] = useState([])

  const { data } = useHatGets()
  const mutation = useHatReorder()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  useEffect(() => {
    if (!data?.data) return

    setThemes(data.data)
  }, [data])

  const handleDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return

    setThemes((current) => {
      const oldIndex = current.findIndex((theme) => theme.id === active.id)

      const newIndex = current.findIndex((theme) => theme.id === over.id)

      if (oldIndex === -1 || newIndex === -1) return current

      return arrayMove(current, oldIndex, newIndex)
    })
  }

  const handleSave = async () => {
    const payload = themes.map((theme, index) => ({
      id: Number(theme.id),
      displayOrder: index,
    }))

    try {
      await mutation.mutateAsync(payload)
      console.log("Sắp xếp chủ đề thành công.")
    } catch (error) {
      console.error("Sắp xếp chủ đề thất bại:", error)
    }
  }

  return (
    <Box
      sx={{
        width: "100%",
        mx: "auto",
        px: {
          xs: 1,
          sm: 2,
          md: 3,
        },
        py: 2,
        boxSizing: "border-box",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mb: 2.5,
        }}
      >
        <Box>
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              fontSize: {
                xs: "1.1rem",
                sm: "1.25rem",
              },
            }}
          >
            Sắp xếp chủ đề
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.5 }}
          >
            Nhấn giữ biểu tượng kéo để thay đổi vị trí
          </Typography>
        </Box>

        <Typography
          variant="body2"
          color="text.secondary"
          fontWeight={600}
        >
          {themes.length} chủ đề
        </Typography>
      </Box>

      {/* Sortable grid */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToFirstScrollableAncestor, restrictToWindowEdges]}
      >
        <SortableContext
          items={themes.map((theme) => theme.id)}
          strategy={rectSortingStrategy}
        >
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, minmax(0, 1fr))",
                sm: "repeat(3, minmax(0, 1fr))",
                md: "repeat(4, minmax(0, 1fr))",
              },
              gap: {
                xs: 1,
                sm: 1.5,
                md: 2,
              },
            }}
          >
            {themes.map((theme) => (
              <SortableTheme
                key={theme.id}
                theme={theme}
              />
            ))}
          </Box>
        </SortableContext>
      </DndContext>

      {/* Save button */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          mt: 3,
        }}
      >
        <Button
          variant="contained"
          onClick={handleSave}
          disabled={!themes.length || mutation.isPending}
          fullWidth
          sx={{
            maxWidth: {
              xs: "100%",
              sm: 180,
            },
            py: 1,
            fontWeight: 600,
            borderRadius: 2,
          }}
        >
          {mutation.isPending ? (
            <>
              <CircularProgress
                size={18}
                color="inherit"
                sx={{ mr: 1 }}
              />
              Đang lưu...
            </>
          ) : (
            "Lưu sắp xếp"
          )}
        </Button>
      </Box>
    </Box>
  )
}

export default ReorderHat
