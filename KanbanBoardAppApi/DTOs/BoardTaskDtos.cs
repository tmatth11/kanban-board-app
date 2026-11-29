using System.ComponentModel.DataAnnotations;

namespace KanbanBoardAppApi.DTOs;

public record CreateInitialSubtaskRequest
(
    [Required(ErrorMessage = "Subtask name is required.")]
    [StringLength(75, MinimumLength = 1, ErrorMessage = "{0} must be between {2} and {1} characters.")]
    string Name
);

public record CreateBoardTaskRequest
(
    [Required(ErrorMessage = "Column ID is required.")]
    Guid? ColumnId,

    [Required(ErrorMessage = "Board task title is required.")]
    [StringLength(75, MinimumLength = 1, ErrorMessage = "{0} must be between {2} and {1} characters.")]
    string Title,

    [StringLength(5000, ErrorMessage = "Board task description must not exceed 5000 characters.")]
    string? Description,

    IReadOnlyList<CreateInitialSubtaskRequest>? Subtasks
);

public record UpdateBoardTaskTitleRequest
(
    [Required(ErrorMessage = "Board task title is required.")]
    [StringLength(75, MinimumLength = 1, ErrorMessage = "{0} must be between {2} and {1} characters.")]
    string Title
);

public record UpdateBoardTaskDescriptionRequest
(
    [StringLength(5000, ErrorMessage = "Board task description must not exceed 5000 characters.")]
    string? Description
);

public record UpdateBoardTaskColumnRequest
(
    [Required(ErrorMessage = "Column ID is required.")]
    Guid? ColumnId
);

public record MoveBoardTaskRequest
(
    [Required(ErrorMessage = "Target column ID is required.")]
    Guid? TargetColumnId,

    [Required(ErrorMessage = "New position is required.")]
    double? NewPosition
);

public record BoardTaskSummaryResponse
(
    Guid Id,
    Guid ColumnId,
    string Title,
    double Position,
    int CompletedSubtasksCount,
    int TotalSubtasksCount
);

public record BoardTaskDetailResponse
(
    Guid Id,
    Guid ColumnId,
    string Title,
    string? Description,
    double Position,
    DateTime CreatedAt,
    IReadOnlyList<SubtaskResponse> Subtasks
);