import django_filters
from .models import Categoria, passwordEntry

class CredencialFilter(django_filters.FilterSet):
    categoria= django_filters.ModelChoiceFilter(queryset=None)

    class Meta:
        model=passwordEntry
        fields= ['categoria']

    def __init__(self, *args, **kwargs):
        request= kwargs.pop('request', None)
        super().__init__(*args, **kwargs)

        if request is None or not request.user.is_authenticated:
            return
        
        self.filters['categoria'].queryset= Categoria.objects.filter(user=request.user)