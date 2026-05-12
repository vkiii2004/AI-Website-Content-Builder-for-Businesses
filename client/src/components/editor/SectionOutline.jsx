import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEditorStore } from '../../store/editorStore.js';

function SortableRow({ id, children }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.45rem 0.5rem',
        borderRadius: 8,
        border: '1px solid var(--border)',
        background: 'var(--surface2)',
        marginBottom: '0.35rem',
      }}
    >
      <button
        type="button"
        className="btn btn-ghost"
        style={{ padding: '0.25rem 0.4rem', cursor: 'grab' }}
        {...attributes}
        {...listeners}
        aria-label="Drag to reorder"
      >
        ⋮⋮
      </button>
      {children}
    </div>
  );
}

export function SectionOutline() {
  const sections = useEditorStore((s) => s.sections);
  const selectedId = useEditorStore((s) => s.selectedSectionId);
  const selectSection = useEditorStore((s) => s.selectSection);
  const toggleSectionVisible = useEditorStore((s) => s.toggleSectionVisible);
  const reorderSections = useEditorStore((s) => s.reorderSections);

  const layoutSections = [...sections].filter((s) => s.type !== 'seo').sort((a, b) => a.order - b.order);
  const ids = layoutSections.map((s) => s.id);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = ids.indexOf(active.id);
    const newIndex = ids.indexOf(over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const newOrder = arrayMove(ids, oldIndex, newIndex);
    reorderSections(newOrder);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        {layoutSections.map((s) => (
          <SortableRow key={s.id} id={s.id}>
            <button
              type="button"
              onClick={() => selectSection(s.id)}
              style={{
                flex: 1,
                textAlign: 'left',
                background: 'transparent',
                border: 'none',
                color: selectedId === s.id ? 'var(--accent)' : 'var(--text)',
                fontWeight: selectedId === s.id ? 700 : 500,
                cursor: 'pointer',
                padding: '0.15rem 0',
              }}
            >
              {s.type}
              {s.visible === false ? ' (hidden)' : ''}
            </button>
            <button type="button" className="btn btn-ghost" style={{ padding: '0.2rem 0.45rem' }} onClick={() => toggleSectionVisible(s.id)}>
              {s.visible === false ? 'Show' : 'Hide'}
            </button>
          </SortableRow>
        ))}
      </SortableContext>
    </DndContext>
  );
}
