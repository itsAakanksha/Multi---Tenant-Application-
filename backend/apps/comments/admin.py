# apps/comments/admin.py
from django.contrib import admin
from .models import TaskComment

admin.site.register(TaskComment)