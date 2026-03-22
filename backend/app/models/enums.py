from enum import Enum

class QuestionStatus(str, Enum):
    new = 'new'
    learning = 'learning'
    reviewed = 'reviewed'